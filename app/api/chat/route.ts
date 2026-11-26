import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getPortfolioKnowledge, getSystemInstruction } from "@/lib/ai-assistant-data";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function getLocalFallbackResponse(userPrompt: string): string {
  const p = userPrompt.toLowerCase();

  if (p.includes("skill") || p.includes("stack") || p.includes("tech") || p.includes("language")) {
    return `**Janaka's Core Tech Stack & Skills:**
- **Languages:** Java, JavaScript, TypeScript, Python, C/C++, SQL
- **Frontend:** React, Next.js, Tailwind CSS, Angular, Bootstrap
- **Backend:** Node.js, Express.js, NestJS, Spring Boot, FastAPI, Java EE
- **Databases & Cloud:** PostgreSQL, Supabase, MySQL, MongoDB, Firebase, AWS
- **Architecture & Tools:** RESTful APIs, Microservices, Git, Docker, Prisma ORM, Jira

Would you like to see projects built with any specific technology?`;
  }

  if (p.includes("project") || p.includes("work") || p.includes("portfolio") || p.includes("ecommerce") || p.includes("pos")) {
    return `**Here are some of Janaka's standout projects:**
1. **E-Commerce Platform (MERN):** Full-stack shopping system with Stripe payments, admin portal, and order tracking. [Visit Demo](https://vibewear.lk/)
2. **Point of Sale (POS) System:** Enterprise retail software built with Spring Boot, React.js, and MySQL.
3. **Voxicore Corporate Website:** High-performance, SEO-optimized agency portal developed with Next.js. [Visit Demo](https://www.voxicore.com/)
4. **Parcel Management API:** High-speed tracking API built with Python & FastAPI.
5. **Payroll & Invoice Generators:** Desktop business applications engineered in Java / JavaFX.

You can also explore all projects directly in the [Projects section](/projects).`;
  }

  if (p.includes("experience") || p.includes("zebra") || p.includes("intern") || p.includes("job")) {
    return `**Janaka's Professional Experience:**
- **Software Engineer Intern @ Zebra Technologies** (Jan 2025 - Jul 2025):
  Contributed to Android Open Source Project (AOSP) framework customization and system enhancements in Java within an Agile/Scrum environment.`;
  }

  if (p.includes("education") || p.includes("degree") || p.includes("colombo") || p.includes("university") || p.includes("study")) {
    return `**Education Background:**
- **BSc (Honours) in Electronics and Information Technology**
  *University of Colombo — Sri Lanka (2021 - 2025)*
  Graduated with Second Class Honours.`;
  }

  if (p.includes("cv") || p.includes("resume") || p.includes("download")) {
    return `You can download Janaka's latest verified resume right here:
📄 [Download Janaka's CV](/cv/janaka-prasad-cv-v2.pdf)

Feel free to ask if you want highlights of his work or recommendations for specific roles!`;
  }

  if (p.includes("contact") || p.includes("hire") || p.includes("email") || p.includes("phone") || p.includes("whatsapp") || p.includes("available")) {
    return `**Get in Touch with Janaka:**
Janaka is open to full-time engineering roles, high-impact freelance contracts, and software consulting!
- 📧 **Email:** [contactjpmails@gmail.com](mailto:contactjpmails@gmail.com)
- 💬 **WhatsApp / Phone:** [+94 71 3031383](https://wa.me/94713031383)
- 💼 **LinkedIn:** [linkedin.com/in/janaka-prasad](https://linkedin.com/in/janaka-prasad)
- 🐙 **GitHub:** [github.com/janakaprasadq](https://github.com/janakaprasadq)
- 📝 **Contact Form:** [Reach out here](/contact)`;
  }

  return `Hello! I am **Janaka AI**, Janaka Prasad's portfolio assistant.
I can help you with:
- 🛠️ **Tech Stack & Skills** (Java, TypeScript, Next.js, Spring Boot, etc.)
- 🚀 **Featured Projects** & live demos
- 💼 **Work Experience** at Zebra Technologies
- 📄 **Resume / CV Download**
- 📬 **Direct Contact & Availability for Hire**

What would you like to explore?`;
}

export async function POST(req: NextRequest) {
  let latestMessage = "";
  try {
    const body = await req.json();
    const messages: ChatMessage[] = body.messages || [];

    if (!messages.length) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    latestMessage = messages[messages.length - 1]?.content || "";
    const apiKey = process.env.GEMINI_API_KEY;

    // If no API key is provided, gracefully serve the local knowledge base fallback
    if (!apiKey || apiKey === "your-gemini-api-key-here") {
      const fallbackResponse = getLocalFallbackResponse(latestMessage);
      
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
          // Stream it out chunk by chunk to maintain the streaming UX
          const words = fallbackResponse.split(" ");
          let i = 0;
          const interval = setInterval(() => {
            if (i < words.length) {
              const chunk = (i === 0 ? "" : " ") + words[i];
              controller.enqueue(encoder.encode(chunk));
              i++;
            } else {
              clearInterval(interval);
              controller.close();
            }
          }, 20);
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache",
        },
      });
    }

    // Google Gemini API Stream
    const ai = new GoogleGenAI({ apiKey });
    const knowledge = await getPortfolioKnowledge();
    const systemInstruction = getSystemInstruction(knowledge);

    // Format previous messages for Gemini
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    // Choose modern Gemini models with fallbacks
    const modelsToTry = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"];
    let responseStream = null;
    let selectedModel = "";

    for (const model of modelsToTry) {
      try {
        responseStream = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.6,
          },
        });
        selectedModel = model;
        break;
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.warn(`Gemini model ${model} failed, trying next fallback:`, errorMsg);
      }
    }

    if (!responseStream) {
      throw new Error("Unable to initialize Gemini stream with available models.");
    }

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text;
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (streamErr) {
          console.error("Streaming error:", streamErr);
          controller.error(streamErr);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-AI-Model": selectedModel,
      },
    });
  } catch (error: unknown) {
    console.warn("Chat API error, serving local fallback:", (error as Error)?.message || error);

    // Fallback to local knowledge base so the visitor still gets a helpful answer
    const fallbackText =
      latestMessage
        ? getLocalFallbackResponse(latestMessage)
        : "I encountered a temporary connection issue. However, you can review Janaka's full experience, projects, and contact info directly on this site or reach him on WhatsApp: wa.me/94713031383.";
    return new Response(fallbackText, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      status: 200,
    });
  }
}
