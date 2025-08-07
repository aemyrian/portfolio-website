// Dashboard JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Auto-resize textareas
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        autoResizeTextarea(textarea);
        textarea.addEventListener('input', () => autoResizeTextarea(textarea));
    });

    // Title to slug generation
    const titleInput = document.getElementById('title');
    if (titleInput) {
        titleInput.addEventListener('input', function() {
            // Auto-generate slug preview (optional feature)
            const slug = generateSlug(this.value);
            // You could show this in a preview element
        });
    }

    // Form validation
    const blogForm = document.querySelector('.blog-form');
    if (blogForm) {
        blogForm.addEventListener('submit', function(e) {
            if (!validateBlogForm()) {
                e.preventDefault();
            }
        });
    }

    // AI form enhancements
    const aiForm = document.querySelector('.ai-form');
    if (aiForm) {
        aiForm.addEventListener('submit', function(e) {
            const submitBtn = this.querySelector('button[type="submit"]');
            showLoadingState(submitBtn);
        });
    }

    // Character counters
    addCharacterCounters();

    // Auto-save functionality (optional)
    enableAutoSave();
});

function autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
}

function generateSlug(title) {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function validateBlogForm() {
    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    
    if (!title) {
        showAlert('Title is required', 'error');
        return false;
    }
    
    if (!content) {
        showAlert('Content is required', 'error');
        return false;
    }
    
    if (title.length < 10) {
        showAlert('Title should be at least 10 characters long', 'error');
        return false;
    }
    
    if (content.length < 100) {
        showAlert('Content should be at least 100 characters long', 'error');
        return false;
    }
    
    return true;
}

function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;
    
    // Insert at the top of the form
    const form = document.querySelector('.blog-form') || document.querySelector('.ai-form');
    if (form) {
        form.insertBefore(alert, form.firstChild);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            alert.remove();
        }, 5000);
    }
}

function showLoadingState(button) {
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    button.disabled = true;
    
    // Reset after form submission (this would normally be handled by page reload)
    setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
    }, 30000); // 30 second timeout
}

function addCharacterCounters() {
    const metaDescription = document.getElementById('meta_description');
    if (metaDescription) {
        const counter = document.createElement('div');
        counter.className = 'character-counter';
        counter.style.cssText = 'font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.5rem;';
        metaDescription.parentNode.appendChild(counter);
        
        function updateCounter() {
            const length = metaDescription.value.length;
            const maxLength = 160;
            counter.textContent = `${length}/${maxLength} characters`;
            
            if (length > maxLength) {
                counter.style.color = 'var(--error-color)';
            } else if (length > 140) {
                counter.style.color = 'var(--warning-color)';
            } else {
                counter.style.color = 'var(--text-secondary)';
            }
        }
        
        metaDescription.addEventListener('input', updateCounter);
        updateCounter();
    }
}

function previewBlog() {
    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const excerpt = document.getElementById('excerpt').value;
    
    if (!title || !content) {
        showAlert('Please fill in title and content to preview', 'error');
        return;
    }
    
    // Open preview in new window
    const previewWindow = window.open('', '_blank', 'width=800,height=600');
    
    const previewHTML = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Preview: ${title}</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
            <link rel="stylesheet" href="style.css">
            <link rel="stylesheet" href="blog-post.css">
            <style>
                body { padding: 2rem; background: var(--bg-color); }
                .preview-header { text-align: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color); }
                .preview-badge { background: var(--primary-color); color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.8rem; margin-bottom: 1rem; }
            </style>
        </head>
        <body>
            <div class="preview-header">
                <div class="preview-badge">PREVIEW MODE</div>
                <h1 style="color: var(--text-primary);">Blog Post Preview</h1>
            </div>
            <article class="blog-post" style="padding-top: 0;">
                <header class="blog-post-header">
                    <div class="container">
                        <h1 class="blog-post-title">${title}</h1>
                        <div class="blog-post-meta">
                            <div class="meta-item">
                                <i class="fas fa-calendar"></i>
                                <time>${new Date().toLocaleDateString()}</time>
                            </div>
                            <div class="meta-item">
                                <i class="fas fa-user"></i>
                                <span>Ahmed Ayan</span>
                            </div>
                        </div>
                        ${excerpt ? `<p style="font-size: 1.1rem; color: var(--text-secondary); margin-top: 1rem;">${excerpt}</p>` : ''}
                    </div>
                </header>
                <div class="blog-post-content">
                    <div class="container">
                        <div class="content-wrapper">
                            <div class="blog-content">
                                ${content.replace(/\n/g, '<br>')}
                            </div>
                        </div>
                    </div>
                </div>
            </article>
        </body>
        </html>
    `;
    
    previewWindow.document.write(previewHTML);
    previewWindow.document.close();
}

function editBlog(id) {
    // This would typically fetch the blog data and populate the form
    // For now, we'll show a placeholder message
    showAlert('Edit functionality would load the blog data into the form', 'info');
}

function enableAutoSave() {
    const form = document.querySelector('.blog-form');
    if (!form) return;
    
    const inputs = form.querySelectorAll('input, textarea, select');
    let autoSaveTimeout;
    
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                autoSaveDraft();
            }, 10000); // Auto-save after 10 seconds of inactivity
        });
    });
}

function autoSaveDraft() {
    const formData = new FormData(document.querySelector('.blog-form'));
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    // Save to localStorage as backup
    localStorage.setItem('blog_draft', JSON.stringify(data));
    
    // Show subtle indication
    const indicator = document.createElement('div');
    indicator.textContent = 'Draft saved';
    indicator.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 5px;
        font-size: 0.8rem;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(indicator);
    
    // Fade in and out
    setTimeout(() => indicator.style.opacity = '1', 100);
    setTimeout(() => {
        indicator.style.opacity = '0';
        setTimeout(() => indicator.remove(), 300);
    }, 2000);
}

// Load draft on page load
window.addEventListener('load', () => {
    const draft = localStorage.getItem('blog_draft');
    if (draft && confirm('Found a saved draft. Would you like to restore it?')) {
        const data = JSON.parse(draft);
        
        Object.keys(data).forEach(key => {
            const element = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
            if (element) {
                element.value = data[key];
                if (element.tagName === 'TEXTAREA') {
                    autoResizeTextarea(element);
                }
            }
        });
        
        localStorage.removeItem('blog_draft');
    }
});

// SEO Helper Functions
function analyzeSEO() {
    const title = document.getElementById('title').value;
    const content = document.getElementById('content').value;
    const metaDescription = document.getElementById('meta_description').value;
    const keywords = document.getElementById('keywords').value;
    
    let score = 0;
    let suggestions = [];
    
    // Title analysis
    if (title.length >= 30 && title.length <= 60) {
        score += 20;
    } else {
        suggestions.push('Title should be 30-60 characters long');
    }
    
    // Meta description analysis
    if (metaDescription.length >= 120 && metaDescription.length <= 160) {
        score += 20;
    } else {
        suggestions.push('Meta description should be 120-160 characters long');
    }
    
    // Content length analysis
    if (content.length >= 1000) {
        score += 20;
    } else {
        suggestions.push('Content should be at least 1000 characters long');
    }
    
    // Keywords analysis
    if (keywords) {
        const keywordList = keywords.split(',').map(k => k.trim().toLowerCase());
        const contentLower = content.toLowerCase();
        const titleLower = title.toLowerCase();
        
        let keywordScore = 0;
        keywordList.forEach(keyword => {
            if (titleLower.includes(keyword)) keywordScore += 5;
            if (contentLower.includes(keyword)) keywordScore += 5;
        });
        
        score += Math.min(keywordScore, 20);
        
        if (keywordScore < 10) {
            suggestions.push('Include your target keywords in title and content');
        }
    }
    
    // Headings analysis
    const headingCount = (content.match(/<h[1-6]/gi) || []).length;
    if (headingCount >= 2) {
        score += 20;
    } else {
        suggestions.push('Use at least 2 headings (H2, H3) to structure your content');
    }
    
    return { score, suggestions };
}

// Add SEO analysis button
function addSEOAnalysis() {
    const blogForm = document.querySelector('.blog-form');
    if (!blogForm) return;
    
    const seoButton = document.createElement('button');
    seoButton.type = 'button';
    seoButton.className = 'btn btn-secondary';
    seoButton.innerHTML = '<i class="fas fa-search"></i> Analyze SEO';
    seoButton.onclick = showSEOAnalysis;
    
    const formActions = blogForm.querySelector('.form-actions');
    if (formActions) {
        formActions.appendChild(seoButton);
    }
}

function showSEOAnalysis() {
    const { score, suggestions } = analyzeSEO();
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    const content = document.createElement('div');
    content.style.cssText = `
        background: var(--card-bg);
        padding: 2rem;
        border-radius: 15px;
        max-width: 500px;
        width: 90%;
        border: 1px solid var(--border-color);
    `;
    
    content.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h3 style="color: var(--primary-color); margin: 0;">SEO Analysis</h3>
            <button onclick="this.closest('.modal').remove()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">&times;</button>
        </div>
        <div style="margin-bottom: 1.5rem;">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <div style="font-size: 2rem; font-weight: bold; color: ${score >= 80 ? 'var(--success-color)' : score >= 60 ? 'var(--warning-color)' : 'var(--error-color)'};">${score}/100</div>
                <div>
                    <div style="color: var(--text-primary); font-weight: 600;">SEO Score</div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">${score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Improvement'}</div>
                </div>
            </div>
            <div style="background: var(--bg-color); height: 8px; border-radius: 4px; overflow: hidden;">
                <div style="background: ${score >= 80 ? 'var(--success-color)' : score >= 60 ? 'var(--warning-color)' : 'var(--error-color)'}; height: 100%; width: ${score}%; transition: width 0.3s ease;"></div>
            </div>
        </div>
        ${suggestions.length ? `
            <div>
                <h4 style="color: var(--text-primary); margin-bottom: 0.5rem;">Suggestions:</h4>
                <ul style="color: var(--text-secondary); line-height: 1.6;">
                    ${suggestions.map(s => `<li>${s}</li>`).join('')}
                </ul>
            </div>
        ` : '<p style="color: var(--success-color);">Great! Your content is well-optimized for SEO.</p>'}
    `;
    
    modal.className = 'modal';
    modal.appendChild(content);
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Initialize SEO analysis on page load
document.addEventListener('DOMContentLoaded', addSEOAnalysis); 