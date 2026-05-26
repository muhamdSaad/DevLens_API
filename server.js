require('dotenv').config();
const cors = require('cors');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { AzureKeyCredential } = require('@azure/core-auth');
const { default: ModelClient } = require('@azure-rest/ai-inference');

const app = express();
const port = process.env.PORT;

const model = "gpt-4o-mini";
const token = process.env["GITHUB_TOKEN"];
const endpoint = "https://models.github.ai/inference";

app.use(cors());
app.use(express.json());

const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many requests. Try again in 60 seconds."
    }
});

app.use('/api/review', limiter);

app.post('/api/review', async (req, res) => {
    try {
        const { code } = req.body;

        if (!code || typeof code !== 'string' || code.trim().length === 0) {
            return res.status(400).json({ message: "No code provided." });
        }

        const client = ModelClient(
            endpoint,
            new AzureKeyCredential(token),
        );

        const response = await client.path("/chat/completions").post({
            body: {
                messages: [
                    {
                        role: "system", content: `You are a Senior Software Engineer. 
                        1. Detect the language. 
                        2. Point out bugs, performance issues, or security risks. 
                        3. Provide a 'Better Version' of the code. 
                        Format your response in clean Markdown.`
                    },
                    { role: "user", content: code }
                ],
                model: model
            }
        });

        res.status(201).json({ review: response.body["choices"][0].message["content"] });
    } catch (error) {
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message
        });
    }
});

app.listen(port, () => {
    console.log(`Server running on Port ${port}`);
});