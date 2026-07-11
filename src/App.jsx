import { useRef, useState } from "react";
import pdfToText from "react-pdftotext";

function App() {
  const resumeInputRef = useRef(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");

  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setResumeFile(file);

    try {
      const text = await pdfToText(file);
      setResumeText(text);

      console.log("Resume Text:");
      console.log(text);
    } catch (error) {
      console.error("Failed to extract PDF text:", error);
      setErrorMessage("Failed to extract text from the PDF.");
    }
  };

  const handleAnalyzeResume = async () => {
    setErrorMessage("");
    setAnalysisResult(null);

    if (!resumeText) {
      setErrorMessage("Please upload a resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setErrorMessage("Please paste a job description first.");
      return;
    }

    if (!window.puter || !window.puter.ai) {
      setErrorMessage("Puter AI is not loaded yet. Please refresh the page.");
      return;
    }

    const prompt = `
You are an ATS resume analyzer.

Analyze the resume against the job description.

Return ONLY valid JSON. Do not include markdown. Do not include explanations outside the JSON.
Use this exact structure:
{
  "atsScore": 0,
  "jobFitSummary": "",
  "matchedKeywords": [],
  "missingKeywords": [],
  "performanceMetrics": {
    "formatting": 0,
    "contentQuality": 0,
    "atsCompatibility": 0,
    "keywordUsage": 0,
    "quantifiedResults": 0
  },
  "skillsAnalysis": "",
  "experienceAnalysis": "",
  "educationAnalysis": "",
  "projectAnalysis": "",
  "grammarCheck": "",
  "formattingScore": 0,
  "suggestions": []
  "actionItems": [],
   "proTips": [],
}

For atsScore and formattingScore, use 0 to 100.
For performanceMetrics, each score must be a number from 0 to 10, not a percentage.
For actionItems, return 3 specific resume changes the user should make.
For proTips, return 3 professional resume improvement tips.

Resume:
${resumeText}

Job Description:
${jobDescription}
`;

    try {
      setIsAnalyzing(true);

      const response = await window.puter.ai.chat(prompt);

      const responseText =
        typeof response === "string"
          ? response
          : response?.message?.content || response?.text || String(response);

      console.log("AI Raw Response:");
      console.log(responseText);

      const cleanedResponse = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      const parsedResult = JSON.parse(cleanedResponse);

      setAnalysisResult(parsedResult);
    } catch (error) {
      console.error("AI analysis failed:", error);
      setErrorMessage("Something went wrong while analyzing the resume.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const normalizeMetricScore = (score) => {
  const numberScore = Number(score) || 0;

  if (numberScore > 10) {
    return Math.min(numberScore / 10, 10);
  }

  return Math.max(0, Math.min(numberScore, 10));
};


const handleClearResume = () => {
  setResumeFile(null);
  setResumeText("");
  setAnalysisResult(null);
  setErrorMessage("");

  if (resumeInputRef.current) {
    resumeInputRef.current.value = "";
  }
};


const handleDownloadReport = () => {
  if (!analysisResult) return;

  const report = `
AI Resume Analysis Report
=========================

ATS Score:
${analysisResult.atsScore}%

Job Fit Summary:
${analysisResult.jobFitSummary || "N/A"}

Performance Metrics:
- Formatting: ${analysisResult.performanceMetrics?.formatting ?? "N/A"}/10
- Content Quality: ${analysisResult.performanceMetrics?.contentQuality ?? "N/A"}/10
- ATS Compatibility: ${analysisResult.performanceMetrics?.atsCompatibility ?? "N/A"}/10
- Keyword Usage: ${analysisResult.performanceMetrics?.keywordUsage ?? "N/A"}/10
- Quantified Results: ${analysisResult.performanceMetrics?.quantifiedResults ?? "N/A"}/10

Matched Keywords:
${analysisResult.matchedKeywords?.map((item) => `- ${item}`).join("\n") || "N/A"}

Missing Keywords:
${analysisResult.missingKeywords?.map((item) => `- ${item}`).join("\n") || "N/A"}

Skills Analysis:
${analysisResult.skillsAnalysis || "N/A"}

Experience Analysis:
${analysisResult.experienceAnalysis || "N/A"}

Education Analysis:
${analysisResult.educationAnalysis || "N/A"}

Project Analysis:
${analysisResult.projectAnalysis || "N/A"}

Grammar Check:
${analysisResult.grammarCheck || "N/A"}

Action Items:
${analysisResult.actionItems?.map((item) => `- ${item}`).join("\n") || "N/A"}

Pro Tips:
${analysisResult.proTips?.map((item) => `- ${item}`).join("\n") || "N/A"}

Suggestions:
${analysisResult.suggestions?.map((item) => `- ${item}`).join("\n") || "N/A"}
`;

  const blob = new Blob([report], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "resume-analysis-report.txt";
  link.click();

  URL.revokeObjectURL(url);
};


  return (
    <main className="min-h-screen bg-main-gradient text-white px-6 py-10">
      <section className="max-w-4xl mx-auto">
        <h1 className="text-5xl sm:text-7xl font-bold mb-4 text-center">
          AI Resume Analyzer
        </h1>

        <p className="text-lg text-gray-300 mb-10 text-center">
          Upload your resume and compare it with a job description to get ATS
          feedback, keyword analysis, and improvement suggestions.
        </p>

        <div className="bg-white/10 border border-white/20 rounded-2xl p-6 space-y-6">
          <div>
            <label className="block mb-2 font-semibold">Upload Resume</label>

         <input
  ref={resumeInputRef}
  type="file"
  accept=".pdf"
  onChange={handleResumeUpload}
  className="w-full rounded-lg bg-white text-black p-3"
/>

         {resumeFile && (
  <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <p className="text-sm text-green-300">
      Selected: {resumeFile.name}
    </p>

    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => resumeInputRef.current?.click()}
        className="text-sm bg-blue-500/20 text-blue-300 px-3 py-1 rounded-lg"
      >
        Replace
      </button>

      <button
        type="button"
        onClick={handleClearResume}
        className="text-sm bg-red-500/20 text-red-300 px-3 py-1 rounded-lg"
      >
        Clear
      </button>
    </div>
  </div>
)}
            {resumeText && (
              <p className="mt-2 text-sm text-blue-300">
                Resume text extracted successfully.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-2 font-semibold">Job Description</label>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="w-full min-h-48 rounded-lg bg-white text-black p-4"
            />
          </div>

          <button
            onClick={handleAnalyzeResume}
            disabled={isAnalyzing}
            className="w-full bg-white text-black py-3 rounded-xl font-bold disabled:opacity-50"
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
          </button>

          {errorMessage && (
            <p className="text-red-300 text-sm">{errorMessage}</p>
          )}

         {analysisResult && (

  <div className="mt-8 space-y-6">
    <div className="flex justify-end">
  <button
    onClick={handleDownloadReport}
    className="bg-blue-500/20 text-blue-300 border border-blue-300/30 px-4 py-2 rounded-xl font-semibold hover:bg-blue-500/30"
  >
    Download AI Feedback Report
  </button>
</div>
    <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
      <h2 className="text-2xl font-bold mb-2">ATS Score</h2>
      <p className="text-5xl font-bold text-green-300">
        {analysisResult.atsScore}%
      </p>
    </div>


{analysisResult.performanceMetrics && (
  <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
    <h2 className="text-2xl font-bold mb-6">Performance Metrics</h2>

    {[
      ["Formatting", analysisResult.performanceMetrics.formatting],
      ["Content Quality", analysisResult.performanceMetrics.contentQuality],
      ["ATS Compatibility", analysisResult.performanceMetrics.atsCompatibility],
      ["Keyword Usage", analysisResult.performanceMetrics.keywordUsage],
      ["Quantified Results", analysisResult.performanceMetrics.quantifiedResults],
    ].map(([label, score], index) => {
      const normalizedScore = normalizeMetricScore(score);

      return (
        <div key={index} className="mb-5">
          <div className="flex justify-between mb-2">
            <span className="font-semibold">{label}</span>
            <span className="font-bold">
              {normalizedScore.toFixed(1).replace(".0", "")}/10
            </span>
          </div>

          <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
            <div
              className="bg-green-400 h-3 rounded-full"
              style={{ width: `${normalizedScore * 10}%` }}
            ></div>
          </div>
        </div>
      );
    })}
  </div>
)}

{(analysisResult.actionItems || analysisResult.proTips) && (
  <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
    <h2 className="text-2xl font-bold mb-6">Resume Insights</h2>

    <div className="space-y-6">
      {analysisResult.actionItems && (
        <div className="bg-cyan-500/10 border border-cyan-300/20 rounded-xl p-5">
          <h3 className="text-xl font-bold text-cyan-300 mb-3">
            Action Items
          </h3>

          <ul className="space-y-2">
            {analysisResult.actionItems.map((item, index) => (
              <li key={index} className="text-gray-300">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysisResult.proTips && (
        <div className="bg-green-500/10 border border-green-300/20 rounded-xl p-5">
          <h3 className="text-xl font-bold text-green-300 mb-3">
            Pro Tips
          </h3>

          <ul className="space-y-2">
            {analysisResult.proTips.map((tip, index) => (
              <li key={index} className="text-gray-300">
                • {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  </div>
)}

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Matched Keywords</h2>
        <div className="flex flex-wrap gap-2">
          {analysisResult.matchedKeywords?.map((keyword, index) => (
            <span
              key={index}
              className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm"
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Missing Keywords</h2>
        <div className="flex flex-wrap gap-2">
          {analysisResult.missingKeywords?.map((keyword, index) => (
            <span
              key={index}
              className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm"
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Skills Analysis</h2>
        <p className="text-gray-300">{analysisResult.skillsAnalysis}</p>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Experience Analysis</h2>
        <p className="text-gray-300">{analysisResult.experienceAnalysis}</p>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Education Analysis</h2>
        <p className="text-gray-300">{analysisResult.educationAnalysis}</p>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Project Analysis</h2>
        <p className="text-gray-300">{analysisResult.projectAnalysis}</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Grammar Check</h2>
        <p className="text-gray-300">{analysisResult.grammarCheck}</p>
      </div>

      <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-3">Formatting Score</h2>
        <p className="text-4xl font-bold text-blue-300">
          {analysisResult.formattingScore}%
        </p>
      </div>
    </div>

    <div className="bg-white/10 border border-white/20 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-4">Suggestions</h2>
      <ul className="space-y-3">
        {analysisResult.suggestions?.map((suggestion, index) => (
          <li key={index} className="text-gray-300">
            • {suggestion}
          </li>
        ))}
      </ul>
    </div>
  </div>
)}



        </div>
      </section>
    </main>
  );
}

export default App;