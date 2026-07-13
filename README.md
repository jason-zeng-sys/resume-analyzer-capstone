# AI Resume Analyzer and Job Matching Platform

An AI-powered resume analysis web application built with React, Tailwind CSS, and Puter.js. The app allows users to upload a resume PDF, paste a job description, and receive AI-generated feedback including ATS score, keyword analysis, performance metrics, resume insights, and improvement suggestions.

## Project Overview

This project was created as a capstone project to help job seekers evaluate how well their resume matches a specific job description. The application extracts text from an uploaded resume, compares it with the job description, and uses AI to generate structured feedback that helps users improve their resume before applying.

## Features

- Upload a resume PDF
- Extract resume text directly in the browser
- Paste a job description for comparison
- Generate an ATS match score
- Show matched and missing keywords
- Display performance metrics:
  - Formatting
  - Content quality
  - ATS compatibility
  - Keyword usage
  - Quantified results
- Provide resume insights:
  - Action items
  - Pro tips
  - Suggestions
- Download the AI feedback report as a text file
- Frontend-only implementation with no custom backend required

## Tech Stack

- React
- Vite
- Tailwind CSS
- JavaScript
- Puter.js
- react-pdftotext
- GitHub Desktop

## How It Works

The application follows this workflow:

```text
User uploads resume PDF
        ↓
React extracts resume text using react-pdftotext
        ↓
User pastes job description
        ↓
Puter AI compares resume text with job description
        ↓
AI returns structured JSON feedback
        ↓
React displays ATS score, metrics, keywords, insights, and suggestions



## Installation

Clone the repository:

```bash
git clone https://github.com/jason-zeng-sys/resume-analyzer-capstone.git

cd resume-analyzer-capstone
npm install
npm run dev

