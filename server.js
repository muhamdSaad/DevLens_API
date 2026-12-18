require('dotenv').config();
const cors = require('cors');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { ChatOpenAI } = require('@langchain/openai');
const { ChatPromptTemplate } = require('@langchain/core/prompts');
const { StringOutputParser } = require('@langchain/core/output_parsers');

const app = express();
const port = process.env.PORT;

const { LLM_API_KEY, LLM_BASE_URL, LLM_MODEL } = process.env;

if (!LLM_API_KEY || !LLM_BASE_URL || !LLM_MODEL) {
    console.error('Set LLM_API_KEY, LLM_BASE_URL and LLM_MODEL');
    process.exit(1);
}

const llm = new ChatOpenAI({
    model: LLM_MODEL,
    apiKey: LLM_API_KEY,
    temperature: 0.2,
    maxTokens: 2000,
    maxRetries: 1,
    timeout: 60_000,
    configuration: { baseURL: LLM_BASE_URL }
});

const prompt = ChatPromptTemplate.fromMessages([
    [
        'system',
        `You are a Senior Software Engineer.
1. Detect the language.
2. Point out bugs, performance issues, or security risks.
3. Provide a 'Better Version' of the code.
Format your response in clean Markdown.`
    ],
    ['human', '{code}']
]);

const reviewChain = prompt.pipe(llm).pipe(new StringOutputParser());

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '200kb' }));

const limiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Try again in 60 seconds.' }
});

app.use('/api/review', limiter);

app.get('/', (req, res) => res.send('Code reviewer API is running'));

app.post('/api/review', async (req, res) => {
    try {
        const { code } = req.body || {};

        if (!code || typeof code !== 'string' || code.trim().length === 0) {
            return res.status(400).json({ message: 'No code provided.' });
        }

        const review = await reviewChain.invoke({ code });
        res.status(200).json({ review });
    } catch (error) {
        console.error('review error:', error.status, error.message);
        const status = [402, 429].includes(error.status) ? error.status : 500;
        res.status(status).json({
            message:
                status === 429 ? 'AI provider rate limit hit, try again shortly.' :
                    status === 402 ? 'AI provider is out of credits.' :
                        'Internal Server Error',
            error: error.message
        });
    }
});

app.listen(port, () => {
    console.log(`Server running on Port ${port}`);
});