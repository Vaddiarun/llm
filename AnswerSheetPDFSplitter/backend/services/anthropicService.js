// const Anthropic = require('@anthropic-ai/sdk');

// let anthropic;

// function getClient() {
//   if (!anthropic) {
//     anthropic = new Anthropic({
//       apiKey: process.env.ANTHROPIC_API_KEY || 'dummy_key',
//     });
//   }
//   return anthropic;
// }

// // For text-based (digital) PDFs — use extracted text
// async function extractName(textSnippet) {
//   try {
//     const client = getClient();
//     const response = await client.messages.create({
//       model: "claude-haiku-4-5-20251001",
//       max_tokens: 50,
//       temperature: 0,
//       system: `You are a name extraction assistant for student answer sheets.
// Look for a student's full name — it often appears after labels like "Name:", "Student Name:", "Candidate Name:", "Roll No:", or at the top of the page.
// Return ONLY the full name as plain text — no labels, no punctuation, no explanation.
// If no name is found, return 'Unknown'.`,
//       messages: [
//         {
//           role: "user",
//           content: `Extract the student's full name from this answer sheet text:\n\n${textSnippet}`
//         }
//       ]
//     });
//     return response.content[0].text.trim();
//   } catch (error) {
//     console.error("Anthropic API Error:", error);
//     throw new Error("Failed to extract name from Claude API");
//   }
// }

// /**
//  * For scanned / handwritten / image-based PDFs.
//  * Sends the actual PDF binary to Claude's vision API so it can visually
//  * read the content and return structured student name + page range data.
//  */
// async function extractNamesFromPdf(pdfBuffer) {
//   const client = getClient();
//   const pdfBase64 = pdfBuffer.toString('base64');

//   const response = await client.messages.create({
//     model: "claude-sonnet-4-6",
//     max_tokens: 1024,
//     messages: [
//       {
//         role: "user",
//         content: [
//           {
//             type: "document",
//             source: {
//               type: "base64",
//               media_type: "application/pdf",
//               data: pdfBase64
//             }
//           },
//           {
//             type: "text",
//             text: `This is a student answer sheet PDF. Please:
// 1. Identify each distinct student's full name. Names typically appear on the first page of each student's section — look for labels like "Name:", "Student Name:", "Candidate Name:", or a name written at the top.
// 2. Determine which page range (startPage to endPage) belongs to each student.

// Return ONLY a valid JSON array with this exact format — no explanation, no markdown:
// [{"name": "Full Name", "startPage": 1, "endPage": 5}, ...]

// If there is only one student, return a single-element array.
// If a name is partially legible, do your best to read it.
// Only use "Unknown" if you truly cannot find any name anywhere.`
//           }
//         ]
//       }
//     ]
//   });

//   const raw = response.content[0].text.trim();

//   // Strip markdown code fences if Claude wraps the response
//   const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

//   try {
//     return JSON.parse(cleaned);
//   } catch (e) {
//     console.error("Failed to parse Claude JSON response:", cleaned);
//     return [{ name: "Unknown", startPage: 1, endPage: null }];
//   }
// }

// module.exports = {
//   extractName,
//   extractNamesFromPdf
// };

const Anthropic = require('@anthropic-ai/sdk');

let anthropic;

function getClient() {
  if (!anthropic) {
    anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
  }
  return anthropic;
}

// Retry an async fn up to maxRetries times on 429 rate limit errors
async function withRetry(fn, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (err.status === 429 && attempt < maxRetries) {
        const retryAfter = parseInt(err.headers?.['retry-after'] || '15', 10);
        console.log(`[Rate limit] Waiting ${retryAfter}s before retry ${attempt + 1}/${maxRetries}...`);
        await new Promise(r => setTimeout(r, retryAfter * 1000));
      } else {
        throw err;
      }
    }
  }
}

// -------- TEXT BASED PDFs --------
async function extractName(textSnippet) {
  try {
    const client = getClient();

    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 50,
      temperature: 0,
      system: `You are an information extraction system.
Extract the student's full name from answer sheet text.

Rules:
- The name usually appears after labels like "Name", "Student Name", or "Candidate Name".
- Return ONLY the student's full name.
- No explanation.
- If no name is found return: not found.`,
      messages: [
        {
          role: "user",
          content: `Answer sheet text:\n\n${textSnippet}`
        }
      ]
    });

    return response.content[0].text.trim();

  } catch (error) {
    console.error("Anthropic API Error:", error);
    throw new Error("Failed to extract name from Claude API");
  }
}


// -------- SCANNED / IMAGE PDFs --------
async function extractNamesFromPdf(pdfBuffer) {
  const { PDFDocument } = require('pdf-lib');

  // Extract only the first page to minimize token usage
  let bufferToSend = pdfBuffer;
  try {
    const srcDoc = await PDFDocument.load(pdfBuffer);
    if (srcDoc.getPageCount() > 1) {
      const firstPageDoc = await PDFDocument.create();
      const [page] = await firstPageDoc.copyPages(srcDoc, [0]);
      firstPageDoc.addPage(page);
      bufferToSend = Buffer.from(await firstPageDoc.save());
    }
  } catch (e) {
    // If extraction fails, fall back to full PDF
  }

  const client = getClient();
  const pdfBase64 = bufferToSend.toString("base64");

  const response = await withRetry(() => client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    temperature: 0,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: pdfBase64
            }
          },
          {
            type: "text",
            text: `
You are an information extraction system.

Task:
Extract the student's full name from this answer sheet.

Rules:
- The name is usually written near "Name", "Student Name", or "Candidate Name".
- It typically appears at the top of the first page.
- Carefully read handwritten text.

Return ONLY valid JSON in this format:

{"name":"Full Name"}

If no name is found return:

{"name":"Unknown"}
`
          }
        ]
      }
    ]
  }));

  const raw = response.content[0].text.trim();

  // remove markdown fences if Claude adds them
  const cleaned = raw
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("JSON Parse Error:", cleaned);
    return { name: "Unknown" };
  }
}

module.exports = {
  extractName,
  extractNamesFromPdf
};