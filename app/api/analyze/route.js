import { NextResponse } from 'next/server';
import { writeFile, unlink, readFile } from 'fs/promises';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import nodemailer from 'nodemailer';
import Papa from 'papaparse';

const execAsync = promisify(exec);

export async function POST(request) {
  let inputPath = '';
  let outputPath = '';

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const weights = formData.get('weights');
    const impacts = formData.get('impacts');
    const email = formData.get('email');

    if (!file || !weights || !impacts || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Save uploaded file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const timestamp = Date.now();
    inputPath = join(process.cwd(), `input_${timestamp}.csv`);
    outputPath = join(process.cwd(), `output_${timestamp}.csv`);

    await writeFile(inputPath, buffer);

    // Get Python and package name from environment variables
    const pythonPath = process.env.PYTHON_PATH || 'python';
    const packageName = process.env.TOPSIS_PACKAGE_NAME || 'topsis';
    
    // Run your TOPSIS package
    // Adjust the command based on how your package is invoked
    // Common patterns:
    // Option 1: topsis input.csv weights impacts
    // Option 2: python -m topsis input.csv weights impacts
    // Option 3: topsis-cli input.csv weights impacts
    
    const command = `${pythonPath} -m ${packageName} "${inputPath}" "${weights}" -- "${impacts}" "${outputPath}"`;
    
    console.log('Executing command:', command);
    
    try {
      const { stdout, stderr } = await execAsync(command);
      console.log('TOPSIS stdout:', stdout);
      if (stderr) console.log('TOPSIS stderr:', stderr);
    } catch (execError) {
      console.error('Python execution error:', execError);
      return NextResponse.json(
        { error: `TOPSIS calculation failed: ${execError.message}` },
        { status: 500 }
      );
    }

    // Read the result
    const resultBuffer = await readFile(outputPath);
    const resultText = resultBuffer.toString('utf-8');

    // Parse CSV result
    const parsed = Papa.parse(resultText, { header: true });
    const headers = parsed.meta.fields || [];
    const data = parsed.data;

    // Send email with attachment
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'TOPSIS Analysis Results',
      html: `
        <h2>TOPSIS Analysis Results</h2>
        <p>Your TOPSIS analysis has been completed successfully.</p>
        <p>Please find the detailed results in the attached CSV file.</p>
        <br>
        <p>Summary:</p>
        <ul>
          <li>Total alternatives analyzed: ${data.length}</li>
          <li>Criteria count: ${headers.length - 3}</li>
        </ul>
        <br>
        <p>Thank you for using our TOPSIS MCDM service!</p>
      `,
      attachments: [
        {
          filename: 'topsis_results.csv',
          content: resultBuffer,
        },
      ],
    };

    await transporter.sendMail(mailOptions);

    // Cleanup files
    await unlink(inputPath);
    await unlink(outputPath);

    return NextResponse.json({
      success: true,
      message: 'Analysis completed and results sent to email',
      headers: headers,
      data: data,
    });

  } catch (error) {
    console.error('Error in TOPSIS analysis:', error);
    
    // Cleanup files if they exist
    try {
      if (inputPath) await unlink(inputPath);
      if (outputPath) await unlink(outputPath);
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError);
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};