<?php
// AI Content Generation Functions

function generateBlogWithAI($topic, $keywords, $style, $config) {
    try {
        // Generate comprehensive SEO-optimized content
        $content_data = generateAIContent($topic, $keywords, $style, $config);
        
        // Generate AI image
        $featured_image = generateAIImage($topic, $config);
        
        // Extract title from content or generate one
        $title = extractTitleFromContent($content_data['content']) ?: generateSEOTitle($topic, $keywords);
        
        // Generate meta description
        $meta_description = generateMetaDescription($content_data['content'], $keywords, $config);
        
        // Generate excerpt
        $excerpt = generateExcerpt($content_data['content']);
        
        return [
            'title' => $title,
            'excerpt' => $excerpt,
            'content' => $content_data['content'],
            'meta_description' => $meta_description,
            'featured_image' => $featured_image,
            'keywords' => $keywords,
            'word_count' => str_word_count(strip_tags($content_data['content'])),
            'reading_time' => calculateReadingTime($content_data['content'])
        ];
        
    } catch (Exception $e) {
        error_log("AI Generation Error: " . $e->getMessage());
        return [
            'title' => "Error: Could not generate content",
            'excerpt' => "Please check your AI API configuration and try again.",
            'content' => "<p>Content generation failed. Error: " . htmlspecialchars($e->getMessage()) . "</p>",
            'meta_description' => "Error generating content",
            'featured_image' => $config['seo']['default_image']
        ];
    }
}

function generateAIContent($topic, $keywords, $style, $config) {
    $openai_config = $config['openai'];
    $content_config = $config['content'];
    
    // Build comprehensive prompt for SEO-optimized content
    $prompt = buildContentPrompt($topic, $keywords, $style, $content_config);
    
    $data = [
        'model' => $openai_config['model'],
        'messages' => [
            [
                'role' => 'system',
                'content' => 'You are an expert SEO content writer and web developer. Create comprehensive, engaging, and SEO-optimized blog posts that rank well in search engines. Use proper HTML structure with headings, lists, and formatting.'
            ],
            [
                'role' => 'user',
                'content' => $prompt
            ]
        ],
        'max_tokens' => $openai_config['max_tokens'],
        'temperature' => $openai_config['temperature']
    ];
    
    $response = makeOpenAIRequest('https://api.openai.com/v1/chat/completions', $data, $openai_config['api_key']);
    
    if (!$response || !isset($response['choices'][0]['message']['content'])) {
        throw new Exception('Failed to generate content from OpenAI');
    }
    
    $raw_content = $response['choices'][0]['message']['content'];
    
    // Post-process content for better SEO
    $processed_content = postProcessContent($raw_content, $keywords);
    
    return [
        'content' => $processed_content,
        'raw_content' => $raw_content
    ];
}

function buildContentPrompt($topic, $keywords, $style, $content_config) {
    $word_count = $content_config['target_word_count'];
    $min_words = $content_config['min_word_count'];
    
    $style_instructions = [
        'technical' => "Write a comprehensive technical guide that includes code examples, best practices, implementation details, and advanced techniques.",
        'tutorial' => "Create a detailed step-by-step tutorial with clear instructions, prerequisites, examples, and troubleshooting tips.",
        'trends' => "Write an engaging analysis of current trends, industry insights, future predictions, and expert opinions.",
        'tips' => "Create an actionable listicle with practical tips, real-world examples, and implementation strategies."
    ];
    
    $style_instruction = $style_instructions[$style] ?? $style_instructions['technical'];
    
    $prompt = "Topic: {$topic}
Target Keywords: {$keywords}
Content Style: {$style_instruction}

Create a comprehensive, SEO-optimized blog post with the following requirements:

CONTENT REQUIREMENTS:
- Target word count: {$word_count} words (minimum {$min_words} words)
- Use proper HTML structure with H2, H3 headings for better SEO
- Include the target keywords naturally throughout the content
- Write in an engaging, professional tone suitable for developers and tech professionals
- Include practical examples and actionable advice
- Focus on providing genuine value and solving real problems

STRUCTURE REQUIRED:
1. Compelling introduction that hooks the reader and clearly states what they'll learn
2. Multiple H2 sections covering different aspects of the topic comprehensively
3. Use H3 subheadings within sections when appropriate for better organization
4. Include bullet points and numbered lists for improved readability and scannability
5. Add code examples in <pre><code> blocks when relevant to the topic
6. Include a FAQ section with 3-5 common questions and detailed answers
7. Strong conclusion with actionable next steps and call-to-action

SEO OPTIMIZATION REQUIREMENTS:
- Use the primary keyword '{$keywords}' in the first paragraph naturally
- Include variations and long-tail versions of the target keywords throughout
- Write meta-worthy content that could appear in featured snippets
- Structure content for voice search optimization
- Include internal linking opportunities (mention related topics)
- Write compelling subheadings that people would search for
- Add practical examples that developers can implement immediately

TECHNICAL FOCUS:
Since this is for a developer's blog, ensure the content:
- Includes actual code examples where relevant
- Mentions specific tools, frameworks, or technologies
- Provides step-by-step implementation guidance
- Discusses best practices and common pitfalls
- References current industry standards and trends
- Includes performance considerations
- Mentions compatibility and browser support where relevant

Make the content comprehensive, authoritative, and designed to rank well in search results while providing genuine value to developers and tech professionals interested in {$topic}. The goal is to create content that establishes expertise and drives organic traffic.";

    return $prompt;
}

function generateAIImage($topic, $config) {
    if (!$config['image_generation']['enabled']) {
        return $config['seo']['default_image'];
    }
    
    $service = $config['image_generation']['service'];
    
    switch ($service) {
        case 'openai':
            return generateOpenAIImage($topic, $config);
        case 'unsplash':
            return generateUnsplashImage($topic, $config);
        default:
            return $config['seo']['default_image'];
    }
}

function generateOpenAIImage($topic, $config) {
    $openai_config = $config['openai'];
    $image_config = $config['image_generation'];
    
    // Create a detailed prompt for the image
    $image_prompt = "Create a professional, modern blog featured image for a web development article about '{$topic}'. 
    The image should be:
    - Clean, professional, and modern design
    - Technology/web development themed with subtle tech elements
    - Suitable for a blog header with good contrast
    - Modern color scheme (dark blues, teals, or purples work well)
    - Minimalist design that doesn't look cluttered
    - Space for text overlay if needed
    - Professional enough for a developer's technical blog
    - Abstract or geometric elements related to coding/technology
    - High quality and crisp details";
    
    $data = [
        'model' => 'dall-e-3',
        'prompt' => $image_prompt,
        'n' => 1,
        'size' => $image_config['size'],
        'quality' => $image_config['quality'],
        'style' => $image_config['style']
    ];
    
    try {
        $response = makeOpenAIRequest('https://api.openai.com/v1/images/generations', $data, $openai_config['api_key']);
        
        if ($response && isset($response['data'][0]['url'])) {
            $image_url = $response['data'][0]['url'];
            
            // Download and save the image locally
            $saved_image = downloadAndSaveImage($image_url, $topic);
            return $saved_image ?: $image_url;
        }
    } catch (Exception $e) {
        error_log("OpenAI Image generation error: " . $e->getMessage());
    }
    
    // Fallback to Unsplash
    return generateUnsplashImage($topic, $config);
}

function generateUnsplashImage($topic, $config) {
    $unsplash_config = $config['unsplash'];
    
    if (empty($unsplash_config['access_key'])) {
        return $config['seo']['default_image'];
    }
    
    // Generate search terms based on topic
    $search_terms = generateImageSearchTerms($topic);
    
    try {
        $url = "https://api.unsplash.com/search/photos?" . http_build_query([
            'query' => $search_terms,
            'per_page' => 1,
            'orientation' => 'landscape',
            'client_id' => $unsplash_config['access_key']
        ]);
        
        $context = stream_context_create([
            'http' => [
                'timeout' => 10,
                'user_agent' => 'Ahmed Ayan Blog'
            ]
        ]);
        
        $response = file_get_contents($url, false, $context);
        $data = json_decode($response, true);
        
        if ($data && isset($data['results'][0]['urls']['regular'])) {
            return $data['results'][0]['urls']['regular'];
        }
    } catch (Exception $e) {
        error_log("Unsplash image error: " . $e->getMessage());
    }
    
    return $config['seo']['default_image'];
}

function generateImageSearchTerms($topic) {
    // Convert topic to relevant image search terms
    $terms = strtolower($topic);
    
    // Tech-related search terms for better image relevance
    $tech_terms = [
        'programming', 'coding', 'development', 'technology', 
        'computer', 'software', 'web development', 'coding setup',
        'developer workspace', 'technology concept'
    ];
    
    // Clean up the topic and add tech context
    $clean_topic = preg_replace('/[^a-zA-Z0-9\s]/', '', $terms);
    $search_terms = $clean_topic . ' ' . $tech_terms[array_rand($tech_terms)];
    
    return trim($search_terms);
}

function downloadAndSaveImage($image_url, $topic) {
    try {
        // Create images directory if it doesn't exist
        $images_dir = 'images/blog/';
        if (!is_dir($images_dir)) {
            mkdir($images_dir, 0755, true);
        }
        
        // Generate filename
        $filename = $images_dir . sanitizeFilename($topic) . '_' . time() . '.jpg';
        
        // Download image with timeout
        $context = stream_context_create([
            'http' => [
                'timeout' => 30,
                'user_agent' => 'Ahmed Ayan Blog'
            ]
        ]);
        
        $image_data = file_get_contents($image_url, false, $context);
        if ($image_data) {
            file_put_contents($filename, $image_data);
            return $filename;
        }
    } catch (Exception $e) {
        error_log("Image download error: " . $e->getMessage());
    }
    
    return null;
}

function sanitizeFilename($filename) {
    return preg_replace('/[^a-zA-Z0-9_-]/', '_', strtolower($filename));
}

function makeOpenAIRequest($url, $data, $api_key) {
    if (empty($api_key) || $api_key === 'your-openai-api-key-here') {
        throw new Exception('OpenAI API key not configured. Please update config.php with your API key.');
    }
    
    $ch = curl_init();
    
    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($data),
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $api_key,
            'Content-Type: application/json',
        ],
        CURLOPT_TIMEOUT => 60,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_USERAGENT => 'Ahmed Ayan Blog'
    ]);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    
    curl_close($ch);
    
    if ($error) {
        throw new Exception("CURL error: " . $error);
    }
    
    if ($http_code !== 200) {
        $error_response = json_decode($response, true);
        $error_message = $error_response['error']['message'] ?? 'Unknown API error';
        throw new Exception("OpenAI API error (HTTP {$http_code}): " . $error_message);
    }
    
    return json_decode($response, true);
}

function postProcessContent($content, $keywords) {
    // Clean up any malformed HTML
    $content = trim($content);
    
    // Remove any markdown-style formatting that might have slipped through
    $content = preg_replace('/\*\*(.*?)\*\*/', '<strong>$1</strong>', $content);
    $content = preg_replace('/\*(.*?)\*/', '<em>$1</em>', $content);
    
    // Ensure proper paragraph structure
    if (!preg_match('/^<[a-zA-Z]/', $content)) {
        $content = '<p>' . $content . '</p>';
    }
    
    // Fix any double paragraph tags
    $content = preg_replace('/<\/p>\s*<p>/', '</p><p>', $content);
    
    // Add schema markup for FAQ sections
    $content = addFAQSchema($content);
    
    // Optimize images if any
    $content = optimizeContentImages($content);
    
    // Add internal linking opportunities
    $content = addInternalLinkingHints($content, $keywords);
    
    return $content;
}

function addFAQSchema($content) {
    // Look for FAQ patterns and enhance them
    if (stripos($content, 'FAQ') !== false || stripos($content, 'Frequently Asked Questions') !== false) {
        // Add microdata for better SEO
        $content = preg_replace(
            '/<h3([^>]*)>(.*?FAQ.*?)<\/h3>/i',
            '<h3$1 itemscope itemtype="https://schema.org/Question"><span itemprop="name">$2</span></h3>',
            $content
        );
    }
    return $content;
}

function optimizeContentImages($content) {
    // Add loading="lazy" and proper attributes to images
    $content = preg_replace(
        '/<img([^>]*?)(?:\s+loading=["\'][^"\']*["\'])?([^>]*?)>/i',
        '<img$1 loading="lazy" decoding="async"$2>',
        $content
    );
    
    // Ensure alt attributes exist
    $content = preg_replace(
        '/<img(?![^>]*alt=)([^>]*?)>/i',
        '<img alt="Illustration for blog post"$1>',
        $content
    );
    
    return $content;
}

function addInternalLinkingHints($content, $keywords) {
    // This could be enhanced to suggest internal links based on existing content
    // For now, we'll just ensure keyword variations are properly emphasized
    $keyword_array = array_map('trim', explode(',', $keywords));
    
    foreach ($keyword_array as $keyword) {
        if (strlen($keyword) > 3) {
            // Make first occurrence of each keyword bold (if not already)
            $content = preg_replace(
                '/(?<!<[^>]*)\b(' . preg_quote($keyword, '/') . ')\b(?![^<]*>)/i',
                '<strong>$1</strong>',
                $content,
                1
            );
        }
    }
    
    return $content;
}

function extractTitleFromContent($content) {
    // Try to extract the first H1 or H2 as title
    if (preg_match('/<h[12][^>]*>([^<]+)<\/h[12]>/i', $content, $matches)) {
        return strip_tags(trim($matches[1]));
    }
    
    // Try to extract from first strong text
    if (preg_match('/<strong[^>]*>([^<]+)<\/strong>/i', $content, $matches)) {
        $potential_title = strip_tags(trim($matches[1]));
        if (strlen($potential_title) > 10 && strlen($potential_title) < 100) {
            return $potential_title;
        }
    }
    
    return null;
}

function generateSEOTitle($topic, $keywords) {
    $topic_clean = ucwords(str_replace(['-', '_', '+'], ' ', $topic));
    $year = date('Y');
    $first_keyword = trim(explode(',', $keywords)[0]);
    
    $title_templates = [
        "{$topic_clean}: Complete Developer Guide {$year}",
        "Master {$topic_clean}: Best Practices & Examples {$year}",
        "{$topic_clean} Tutorial: Step-by-Step Implementation Guide",
        "Ultimate {$topic_clean} Guide: Everything You Need to Know",
        "{$first_keyword}: Comprehensive {$topic_clean} Guide {$year}",
        "How to {$topic_clean}: Professional Developer's Guide",
        "{$topic_clean} Best Practices: Expert Tips & Techniques {$year}"
    ];
    
    return $title_templates[array_rand($title_templates)];
}

function generateMetaDescription($content, $keywords, $config) {
    // Extract meaningful sentences from content
    $text = strip_tags($content);
    $sentences = preg_split('/[.!?]+/', $text);
    
    $description = '';
    $target_length = 155;
    
    // Find the most descriptive sentence
    foreach ($sentences as $sentence) {
        $sentence = trim($sentence);
        if (strlen($sentence) > 50 && strlen($sentence) < $target_length) {
            // Check if it contains keywords
            $keyword_array = array_map('trim', explode(',', $keywords));
            foreach ($keyword_array as $keyword) {
                if (stripos($sentence, $keyword) !== false) {
                    $description = $sentence;
                    break 2;
                }
            }
            if (empty($description)) {
                $description = $sentence;
            }
        }
    }
    
    // If no good sentence found, create one
    if (empty($description)) {
        $first_keyword = trim(explode(',', $keywords)[0]);
        $description = "Learn {$first_keyword} with our comprehensive guide. Includes best practices, examples, and expert tips for developers.";
    }
    
    // Ensure proper length
    if (strlen($description) > $target_length) {
        $description = substr($description, 0, $target_length - 3) . '...';
    }
    
    // Ensure it ends properly
    if (!preg_match('/[.!?]$/', $description)) {
        $description = rtrim($description, ' .,;:-') . '.';
    }
    
    return $description;
}

function generateExcerpt($content) {
    $text = strip_tags($content);
    $sentences = preg_split('/[.!?]+/', $text);
    
    $excerpt = '';
    $word_count = 0;
    $target_words = 40;
    
    foreach ($sentences as $sentence) {
        $sentence = trim($sentence);
        if (empty($sentence)) continue;
        
        $sentence_words = str_word_count($sentence);
        if ($word_count + $sentence_words <= $target_words) {
            $excerpt .= $sentence . '. ';
            $word_count += $sentence_words;
        } else {
            break;
        }
    }
    
    if (empty($excerpt)) {
        $words = explode(' ', $text);
        $excerpt = implode(' ', array_slice($words, 0, $target_words)) . '...';
    }
    
    return trim($excerpt);
}

function calculateReadingTime($content) {
    $word_count = str_word_count(strip_tags($content));
    return max(1, ceil($word_count / 200)); // 200 words per minute average reading speed
}

// Content Analysis Functions

function analyzeContentSEO($title, $content, $meta_description, $keywords) {
    $analysis = [
        'score' => 0,
        'suggestions' => [],
        'word_count' => str_word_count(strip_tags($content)),
        'reading_time' => calculateReadingTime($content),
        'keyword_density' => []
    ];
    
    // Title analysis (20 points)
    if (strlen($title) >= 30 && strlen($title) <= 60) {
        $analysis['score'] += 20;
    } else {
        $analysis['suggestions'][] = 'Title should be 30-60 characters for optimal SEO';
    }
    
    // Meta description analysis (20 points)
    if (strlen($meta_description) >= 120 && strlen($meta_description) <= 160) {
        $analysis['score'] += 20;
    } else {
        $analysis['suggestions'][] = 'Meta description should be 120-160 characters';
    }
    
    // Content length analysis (20 points)
    if ($analysis['word_count'] >= 1200) {
        $analysis['score'] += 20;
    } else {
        $analysis['suggestions'][] = 'Content should be at least 1200 words for better ranking';
    }
    
    // Keyword analysis (20 points)
    if ($keywords) {
        $keyword_array = array_map('trim', explode(',', $keywords));
        $content_lower = strtolower($content);
        $title_lower = strtolower($title);
        
        $keyword_score = 0;
        foreach ($keyword_array as $keyword) {
            $keyword_lower = strtolower($keyword);
            $density = substr_count($content_lower, $keyword_lower);
            $analysis['keyword_density'][$keyword] = $density;
            
            if (strpos($title_lower, $keyword_lower) !== false) $keyword_score += 5;
            if (strpos($content_lower, $keyword_lower) !== false) $keyword_score += 5;
        }
        
        $analysis['score'] += min($keyword_score, 20);
        
        if ($keyword_score < 15) {
            $analysis['suggestions'][] = 'Include target keywords in title and content naturally';
        }
    }
    
    // Structure analysis (20 points)
    $heading_count = preg_match_all('/<h[2-6][^>]*>/', $content);
    if ($heading_count >= 3) {
        $analysis['score'] += 20;
    } else {
        $analysis['suggestions'][] = 'Use more headings (H2-H6) to structure your content';
    }
    
    return $analysis;
}
?> 