const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const modelDirectory = path.join(__dirname, '..', 'models', 'ml_model');
const classifierScriptPath = path.join(modelDirectory, 'naive_bayers.py');

const getBundledVenvPython = () => {
  const executable = process.platform === 'win32'
    ? path.join(__dirname, '..', '..', '.venv', 'Scripts', 'python.exe')
    : path.join(__dirname, '..', '..', '.venv', 'bin', 'python');

  return fs.existsSync(executable) ? executable : null;
};

const getPythonCommand = () => {
  if (process.env.PYTHON_EXECUTABLE) {
    return process.env.PYTHON_EXECUTABLE;
  }

  return getBundledVenvPython() || 'python';
};

const classifyDescriptionWithPython = (description) => {
  return new Promise((resolve, reject) => {
    const pythonCommand = getPythonCommand();
    const child = spawn(pythonCommand, [classifierScriptPath], {
      cwd: modelDirectory,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error('Python classifier timed out')); 
      }
    }, 15000);

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (error) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);
      reject(error);
    });

    child.on('close', (code) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);

      const trimmedStdout = stdout.trim();

      if (code !== 0) {
        reject(new Error((stderr || trimmedStdout || `Python classifier exited with code ${code}`).trim()));
        return;
      }

      if (!trimmedStdout) {
        reject(new Error('Python classifier returned no output'));
        return;
      }

      try {
        const parsed = JSON.parse(trimmedStdout);

        if (parsed.ok === false) {
          reject(new Error(parsed.error || 'Python classifier failed'));
          return;
        }

        resolve(parsed);
      } catch (error) {
        reject(new Error(`Invalid JSON from Python classifier: ${error.message}`));
      }
    });

    child.stdin.write(JSON.stringify({ text: description }));
    child.stdin.end();
  });
};

module.exports = {
  classifyDescriptionWithPython,
  getPythonCommand,
  classifierScriptPath,
};