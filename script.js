class ConceptBasedQuestionGenerator {
    constructor() {
        this.currentUser = null;
        this.educationalKeywords = new Set([
            'define', 'explain', 'describe', 'analyze', 'compare', 'contrast', 'evaluate',
            'discuss', 'examine', 'illustrate', 'demonstrate', 'justify', 'interpret',
            'summarize', 'classify', 'differentiate', 'elaborate', 'outline', 'assess'
        ]);
        
        this.questionStarters = {
            short: [
                'Define', 'Explain', 'State', 'List', 'Identify', 'Name', 'Describe briefly',
                'What is', 'What are', 'How does', 'Why is', 'When does', 'Where is'
            ],
            long: [
                'Explain in detail', 'Describe comprehensively', 'Analyze', 'Discuss',
                'Compare and contrast', 'Evaluate', 'Examine', 'Illustrate with examples',
                'Justify', 'Critically analyze', 'Elaborate on', 'Assess the importance of'
            ]
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        logoutBtn.addEventListener('click', () => this.handleLogout());

        // Character counter
        const contentInput = document.getElementById('contentInput');
        contentInput.addEventListener('input', () => this.updateCharCount());

        // Generate button
        const generateBtn = document.getElementById('generateBtn');
        generateBtn.addEventListener('click', () => this.generateQuestionPaper());

        // Download button
        const downloadBtn = document.getElementById('downloadBtn');
        downloadBtn.addEventListener('click', () => this.downloadPDF());

        // Input validation
        const numberInputs = document.querySelectorAll('input[type="number"]');
        numberInputs.forEach(input => {
            input.addEventListener('change', () => this.validateNumberInput(input));
        });
    }

    checkAuthState() {
        const savedUser = localStorage.getItem('qpg_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showMainPage();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Simulate authentication delay
        await this.delay(1000);

        // Demo credentials validation
        if (email === 'admin@gmail.com' && password === 'password123') {
            this.currentUser = { email, name: 'Admin User' };
            localStorage.setItem('qpg_user', JSON.stringify(this.currentUser));
            
            this.showError('Login successful! Redirecting...', false);
            await this.delay(800);
            this.showMainPage();
        } else {
            this.showError('Invalid credentials. Use: admin@gmail.com / password123', true);
        }
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('qpg_user');
        this.showLoginPage();
        
        // Clear form data
        document.getElementById('contentInput').value = '';
        document.getElementById('outputPanel').style.display = 'none';
        this.updateCharCount();
    }

    showMainPage() {
        const loginPage = document.getElementById('loginPage');
        const mainPage = document.getElementById('mainPage');
        
        loginPage.classList.remove('active');
        setTimeout(() => {
            mainPage.classList.add('active');
        }, 400);
    }

    showLoginPage() {
        const loginPage = document.getElementById('loginPage');
        const mainPage = document.getElementById('mainPage');
        
        mainPage.classList.remove('active');
        setTimeout(() => {
            loginPage.classList.add('active');
        }, 400);
        
        // Clear login form
        document.getElementById('loginForm').reset();
        this.showError('', false);
    }

    showError(message, isError = true) {
        const errorElement = document.getElementById('loginError');
        errorElement.textContent = message;
        errorElement.style.color = isError ? '#ff6b6b' : '#4ecdc4';
        errorElement.classList.toggle('show', message !== '');
    }

    updateCharCount() {
        const contentInput = document.getElementById('contentInput');
        const charCount = document.getElementById('charCount');
        charCount.textContent = contentInput.value.length.toLocaleString();
    }

    validateNumberInput(input) {
        const value = parseInt(input.value);
        const min = parseInt(input.getAttribute('min'));
        const max = parseInt(input.getAttribute('max'));

        if (value < min) input.value = min;
        if (value > max) input.value = max;
    }

    async generateQuestionPaper() {
        const content = document.getElementById('contentInput').value.trim();
        
        if (!content) {
            alert('Please enter some content first!');
            return;
        }

        if (content.length < 200) {
            alert('Please enter at least 200 characters of content for better question generation.');
            return;
        }

        // Show loading
        this.showLoading(true);

        // Get user inputs
        const shortCount = parseInt(document.getElementById('shortAnswerCount').value);
        const longCount = parseInt(document.getElementById('longAnswerCount').value);
        const shortMarks = parseInt(document.getElementById('shortAnswerMarks').value);
        const longMarks = parseInt(document.getElementById('longAnswerMarks').value);

        if (shortCount === 0 && longCount === 0) {
            this.showLoading(false);
            alert('Please select at least one question to generate!');
            return;
        }

        // Simulate processing time for better UX
        await this.delay(3000);

        try {
            const questions = this.generateConceptBasedQuestions(content, {
                shortCount,
                longCount,
                shortMarks,
                longMarks
            });

            this.displayQuestionPaper(questions);
            this.showLoading(false);
            
            // Smooth scroll to output
            setTimeout(() => {
                document.getElementById('outputPanel').scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }, 500);
        } catch (error) {
            this.showLoading(false);
            alert('Error generating questions. Please try again.');
            console.error(error);
        }
    }

    generateConceptBasedQuestions(content, settings) {
        // Advanced text analysis
        const analysis = this.analyzeContent(content);
        
        const questions = {
            short: [],
            long: []
        };

        // Generate short answer questions
        for (let i = 0; i < settings.shortCount; i++) {
            const question = this.generateShortQuestion(analysis, i);
            questions.short.push({
                question,
                marks: settings.shortMarks
            });
        }

        // Generate long answer questions
        for (let i = 0; i < settings.longCount; i++) {
            const question = this.generateLongQuestion(analysis, i);
            questions.long.push({
                question,
                marks: settings.longMarks
            });
        }

        return questions;
    }

    analyzeContent(content) {
        // Clean and preprocess content
        const cleanContent = content.replace(/[^\w\s.,;:!?-]/g, ' ').replace(/\s+/g, ' ').trim();
        
        // Extract sentences
        const sentences = cleanContent
            .split(/[.!?]+/)
            .map(s => s.trim())
            .filter(s => s.length > 15)
            .slice(0, 50);

        // Extract key concepts and terms
        const concepts = this.extractConcepts(cleanContent);
        const technicalTerms = this.extractTechnicalTerms(cleanContent);
        const definitions = this.extractDefinitions(sentences);
        const processes = this.extractProcesses(sentences);
        const relationships = this.extractRelationships(sentences);

        return {
            sentences,
            concepts,
            technicalTerms,
            definitions,
            processes,
            relationships,
            content: cleanContent
        };
    }

    extractConcepts(content) {
        const words = content.toLowerCase().split(/\W+/).filter(w => w.length > 3);
        const frequency = {};
        
        // Count word frequency
        words.forEach(word => {
            if (!this.isCommonWord(word)) {
                frequency[word] = (frequency[word] || 0) + 1;
            }
        });

        // Get most frequent meaningful words
        return Object.entries(frequency)
            .filter(([word, count]) => count > 1)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
            .map(([word]) => word);
    }

    extractTechnicalTerms(content) {
        // Extract capitalized terms and potential technical vocabulary
        const terms = [];
        const words = content.split(/\W+/);
        
        words.forEach((word, index) => {
            // Capitalized words (not at sentence start)
            if (word.length > 3 && /^[A-Z]/.test(word) && !/^[A-Z]+$/.test(word)) {
                if (index > 0 && !this.isSentenceStart(words[index - 1])) {
                    terms.push(word);
                }
            }
            
            // Technical suffixes
            if (word.match(/\w+(tion|sion|ment|ness|ity|ism|ology|graphy)$/i)) {
                terms.push(word.toLowerCase());
            }
        });

        return [...new Set(terms)].slice(0, 15);
    }

    extractDefinitions(sentences) {
        const definitions = [];
        
        sentences.forEach(sentence => {
            // Look for definition patterns
            if (sentence.match(/\b(is|are|means|refers to|defined as|known as)\b/i)) {
                const parts = sentence.split(/\b(is|are|means|refers to|defined as|known as)\b/i);
                if (parts.length >= 3) {
                    const term = parts[0].trim();
                    const definition = parts.slice(2).join('').trim();
                    if (term.length > 2 && definition.length > 10) {
                        definitions.push({ term, definition });
                    }
                }
            }
        });

        return definitions.slice(0, 10);
    }

    extractProcesses(sentences) {
        const processes = [];
        
        sentences.forEach(sentence => {
            // Look for process indicators
            if (sentence.match(/\b(process|method|procedure|steps|stages|phases|occurs|happens|results in)\b/i)) {
                processes.push(sentence);
            }
        });

        return processes.slice(0, 8);
    }

    extractRelationships(sentences) {
        const relationships = [];
        
        sentences.forEach(sentence => {
            // Look for relationship indicators
            if (sentence.match(/\b(because|due to|leads to|causes|affects|influences|depends on|related to)\b/i)) {
                relationships.push(sentence);
            }
        });

        return relationships.slice(0, 8);
    }

    isCommonWord(word) {
        const commonWords = new Set([
            'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use',
            'this', 'that', 'with', 'have', 'will', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 'them', 'well', 'were', 'what', 'your',
            'about', 'would', 'there', 'could', 'other', 'after', 'first', 'never', 'these', 'think', 'where', 'being', 'every', 'great', 'might', 'shall', 'still', 'those', 'under', 'while', 'should', 'through', 'before', 'between', 'during', 'without', 'against', 'within'
        ]);
        
        return commonWords.has(word.toLowerCase());
    }

    isSentenceStart(word) {
        return word && word.endsWith('.');
    }

    generateShortQuestion(analysis, index) {
        const questionTypes = [
            () => this.generateDefinitionQuestion(analysis),
            () => this.generateIdentificationQuestion(analysis),
            () => this.generateStateQuestion(analysis),
            () => this.generateListQuestion(analysis),
            () => this.generateExplainBrieflyQuestion(analysis),
            () => this.generateNameQuestion(analysis)
        ];

        const randomType = questionTypes[index % questionTypes.length];
        return randomType();
    }

    generateLongQuestion(analysis, index) {
        const questionTypes = [
            () => this.generateExplainDetailQuestion(analysis),
            () => this.generateAnalyzeQuestion(analysis),
            () => this.generateDiscussQuestion(analysis),
            () => this.generateCompareQuestion(analysis),
            () => this.generateEvaluateQuestion(analysis),
            () => this.generateDescribeQuestion(analysis)
        ];

        const randomType = questionTypes[index % questionTypes.length];
        return randomType();
    }

    // Short Question Generators
    generateDefinitionQuestion(analysis) {
        if (analysis.definitions.length > 0) {
            const def = analysis.definitions[Math.floor(Math.random() * analysis.definitions.length)];
            return `Define ${def.term}.`;
        } else if (analysis.technicalTerms.length > 0) {
            const term = analysis.technicalTerms[Math.floor(Math.random() * analysis.technicalTerms.length)];
            return `Define ${term}.`;
        } else if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Define the concept of ${concept}.`;
        }
        return "Define the main concept discussed in the content.";
    }

    generateIdentificationQuestion(analysis) {
        if (analysis.technicalTerms.length > 0) {
            return "Identify the key technical terms mentioned in the content.";
        } else if (analysis.concepts.length > 0) {
            return "Identify the main concepts discussed.";
        }
        return "Identify the important elements mentioned in the content.";
    }

    generateStateQuestion(analysis) {
        if (analysis.relationships.length > 0) {
            return "State the main principle or law discussed.";
        } else if (analysis.processes.length > 0) {
            return "State the key steps in the process described.";
        }
        return "State the main points covered in the content.";
    }

    generateListQuestion(analysis) {
        if (analysis.concepts.length > 3) {
            return "List the main characteristics or features discussed.";
        } else if (analysis.processes.length > 0) {
            return "List the steps involved in the process.";
        }
        return "List the key points mentioned in the content.";
    }

    generateExplainBrieflyQuestion(analysis) {
        if (analysis.processes.length > 0) {
            const process = analysis.processes[Math.floor(Math.random() * analysis.processes.length)];
            const keywords = this.extractKeywords(process);
            if (keywords.length > 0) {
                return `Explain briefly how ${keywords[0]} works.`;
            }
        } else if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Explain briefly the concept of ${concept}.`;
        }
        return "Explain briefly the main idea presented.";
    }

    generateNameQuestion(analysis) {
        if (analysis.technicalTerms.length > 0) {
            return "Name the different types or categories mentioned.";
        } else if (analysis.concepts.length > 0) {
            return "Name the key components discussed.";
        }
        return "Name the important factors mentioned in the content.";
    }

    // Long Question Generators
    generateExplainDetailQuestion(analysis) {
        if (analysis.processes.length > 0) {
            const process = analysis.processes[Math.floor(Math.random() * analysis.processes.length)];
            const keywords = this.extractKeywords(process);
            if (keywords.length > 0) {
                return `Explain in detail the process of ${keywords[0]} with suitable examples.`;
            }
        } else if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Explain in detail the concept of ${concept} and its applications.`;
        }
        return "Explain in detail the main topic discussed with relevant examples.";
    }

    generateAnalyzeQuestion(analysis) {
        if (analysis.relationships.length > 0) {
            const rel = analysis.relationships[Math.floor(Math.random() * analysis.relationships.length)];
            const keywords = this.extractKeywords(rel);
            if (keywords.length > 1) {
                return `Analyze the relationship between ${keywords[0]} and ${keywords[1]}.`;
            }
        } else if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Analyze the importance and impact of ${concept}.`;
        }
        return "Analyze the main factors and their significance.";
    }

    generateDiscussQuestion(analysis) {
        if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Discuss the role and significance of ${concept} in the given context.`;
        } else if (analysis.technicalTerms.length > 0) {
            const term = analysis.technicalTerms[Math.floor(Math.random() * analysis.technicalTerms.length)];
            return `Discuss the applications and importance of ${term}.`;
        }
        return "Discuss the main topic and its practical implications.";
    }

    generateCompareQuestion(analysis) {
        if (analysis.concepts.length > 1) {
            const concept1 = analysis.concepts[0];
            const concept2 = analysis.concepts[1];
            return `Compare and contrast ${concept1} and ${concept2}.`;
        } else if (analysis.technicalTerms.length > 1) {
            const term1 = analysis.technicalTerms[0];
            const term2 = analysis.technicalTerms[1];
            return `Compare and contrast ${term1} and ${term2}.`;
        }
        return "Compare and contrast the different approaches or methods discussed.";
    }

    generateEvaluateQuestion(analysis) {
        if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Evaluate the advantages and disadvantages of ${concept}.`;
        } else if (analysis.processes.length > 0) {
            return "Evaluate the effectiveness of the method or process described.";
        }
        return "Evaluate the strengths and limitations of the approach discussed.";
    }

    generateDescribeQuestion(analysis) {
        if (analysis.processes.length > 0) {
            const process = analysis.processes[Math.floor(Math.random() * analysis.processes.length)];
            const keywords = this.extractKeywords(process);
            if (keywords.length > 0) {
                return `Describe comprehensively the working and mechanism of ${keywords[0]}.`;
            }
        } else if (analysis.concepts.length > 0) {
            const concept = analysis.concepts[Math.floor(Math.random() * analysis.concepts.length)];
            return `Describe comprehensively the structure and function of ${concept}.`;
        }
        return "Describe comprehensively the main system or structure discussed.";
    }

    extractKeywords(sentence) {
        return sentence.toLowerCase()
            .split(/\W+/)
            .filter(word => word.length > 3 && !this.isCommonWord(word))
            .slice(0, 3);
    }

    displayQuestionPaper(questions) {
        const outputPanel = document.getElementById('outputPanel');
        const questionPaper = document.getElementById('questionPaper');
        
        let html = '<div style="text-align: center; margin-bottom: 40px; border-bottom: 2px solid rgba(102, 126, 234, 0.3); padding-bottom: 20px;">';
        html += '<h2 style="color: #667eea; margin-bottom: 10px; font-size: 2rem;">QUESTION PAPER</h2>';
        html += '<p style="color: rgba(255,255,255,0.8); font-size: 1.1rem;">Generated on ' + new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        }) + '</p>';
        html += '</div>';

        let totalMarks = 0;
        let questionNumber = 1;

        // Short Answer Questions
        if (questions.short.length > 0) {
            html += '<h3>📝 Section A: Short Answer Questions</h3>';
            html += '<p style="color: rgba(255,255,255,0.7); margin-bottom: 25px; font-style: italic;">Answer all questions. Each question carries equal marks.</p>';
            
            questions.short.forEach((q) => {
                html += `<div class="question">
                    <div class="marks">[${q.marks} marks]</div>
                    <div class="question-text">
                        <strong>Q${questionNumber}.</strong> ${q.question}
                    </div>
                </div>`;
                totalMarks += q.marks;
                questionNumber++;
            });
        }

        // Long Answer Questions
        if (questions.long.length > 0) {
            html += '<h3>📚 Section B: Long Answer Questions</h3>';
            html += '<p style="color: rgba(255,255,255,0.7); margin-bottom: 25px; font-style: italic;">Answer all questions. Write detailed explanations with examples where applicable.</p>';
            
            questions.long.forEach((q) => {
                html += `<div class="question">
                    <div class="marks">[${q.marks} marks]</div>
                    <div class="question-text">
                        <strong>Q${questionNumber}.</strong> ${q.question}
                    </div>
                </div>`;
                totalMarks += q.marks;
                questionNumber++;
            });
        }

        // Instructions and total marks
        html += `<div style="margin-top: 40px; padding-top: 25px; border-top: 2px solid rgba(255,255,255,0.2);">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
                <div style="color: rgba(255,255,255,0.8);">
                    <p><strong>Instructions:</strong></p>
                    <ul style="margin-left: 20px; line-height: 1.8;">
                        <li>Read all questions carefully before answering</li>
                        <li>Write clear and concise answers</li>
                        <li>Support your answers with relevant examples</li>
                        <li>Manage your time effectively</li>
                    </ul>
                </div>
                <div style="text-align: right;">
                    <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 15px 25px; border-radius: 15px; color: white;">
                        <strong style="font-size: 1.2rem;">Total Marks: ${totalMarks}</strong>
                    </div>
                </div>
            </div>
        </div>`;

        questionPaper.innerHTML = html;
        outputPanel.style.display = 'block';
        
        // Animate the output panel
        setTimeout(() => {
            outputPanel.style.opacity = '1';
            outputPanel.style.transform = 'translateY(0)';
        }, 200);
    }

    downloadPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Get the question paper content
        const questionPaper = document.getElementById('questionPaper');
        const content = questionPaper.textContent || questionPaper.innerText;
        
        // Set up PDF styling
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('QUESTION PAPER', 105, 25, { align: 'center' });
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text('Generated on ' + new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        }), 105, 35, { align: 'center' });
        
        // Draw a line under header
        doc.setLineWidth(0.5);
        doc.line(20, 40, 190, 40);
        
        // Process content
        const lines = content.split('\n').filter(line => line.trim());
        let yPosition = 55;
        
        doc.setFontSize(12);
        
        lines.forEach(line => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return;
            
            // Check if we need a new page
            if (yPosition > 270) {
                doc.addPage();
                yPosition = 25;
            }
            
            // Handle different line types
            if (trimmedLine.includes('Section')) {
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(14);
                yPosition += 15;
            } else if (trimmedLine.startsWith('Q')) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(11);
                yPosition += 8;
            } else if (trimmedLine.includes('Total Marks')) {
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                yPosition += 15;
            } else if (trimmedLine.includes('Instructions')) {
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                yPosition += 10;
            } else {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
            }
            
            // Split long lines to fit page width
            const splitLines = doc.splitTextToSize(trimmedLine, 170);
            splitLines.forEach(splitLine => {
                if (yPosition > 270) {
                    doc.addPage();
                    yPosition = 25;
                }
                doc.text(splitLine, 20, yPosition);
                yPosition += 6;
            });
        });
        
        // Save the PDF
        const fileName = `concept_based_question_paper_${new Date().toISOString().slice(0, 10)}.pdf`;
        doc.save(fileName);
    }

    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        loadingOverlay.classList.toggle('show', show);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new ConceptBasedQuestionGenerator();
});