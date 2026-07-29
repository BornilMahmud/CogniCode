# CogniCode

CogniCode is an AI-powered documentation platform that transforms raw source code into comprehensive, developer-grade Markdown documentation and living Mermaid.js architecture diagrams.

## Overview

CogniCode streamlines codebase onboarding and documentation workflows by analyzing project files and automatically generating accurate architecture diagrams, entity models, and README structures. Built with React 19, Express, TypeScript, and Firebase Authentication, CogniCode leverages server-side Gemini AI integration to generate structural insights from complex software repositories.

## Features

- **Automated Documentation Generation**: Produces complete README specifications and detailed Markdown documentation directly from project source trees.
- **Interactive Mermaid.js Architecture Diagrams**: Renders interactive component flowcharts, class hierarchies, entity relationship models, and runtime sequence diagrams.
- **Multi-Provider Authentication**: Supports email/password registration, password recovery, and single click OAuth logins via Google and GitHub managed through Firebase Authentication.
- **Protected User Workspaces**: Provides secure user profile management, session persistence controls, and role definitions.
- **Customizable Diagram Themes**: Switch seamlessly between visual themes including Dark Slate, Emerald Forest, and Deep Ocean.
- **Integrated Markdown & Code Tools**: Built-in Markdown renderer with GitHub Flavored Markdown (GFM) support, live editor options, and toast feedback.

## Tech Stack

- **Frontend**: React 19, React DOM, Vite 6, Tailwind CSS v4, Motion, Lucide React, Mermaid 11, React Markdown, Remark GFM
- **Backend**: Node.js, Express, ESBuild, TSX
- **AI & Integrations**: Google GenAI SDK (`@google/genai`), Firebase (Auth, Firestore)
- **Language & Runtime**: TypeScript 5.8, Node.js

## Installation

### Prerequisites

- Node.js (v18.0.0 or higher recommended)
- npm or yarn

### Steps

1. Clone the repository and navigate to the project directory:

