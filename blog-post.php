<?php
// Database configuration
$db_file = 'blog.db';

// Get blog slug from URL
$slug = $_GET['slug'] ?? '';

if (empty($slug)) {
    header('Location: blog.php');
    exit;
}

// Fetch blog post
try {
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $stmt = $pdo->prepare("SELECT * FROM blogs WHERE slug = ? AND status = 'published'");
    $stmt->execute([$slug]);
    $blog = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$blog) {
        header('HTTP/1.0 404 Not Found');
        include '404.php';
        exit;
    }
    
} catch(PDOException $e) {
    header('Location: blog.php');
    exit;
}

// Generate structured data for SEO
$structuredData = [
    "@context" => "https://schema.org",
    "@type" => "BlogPosting",
    "headline" => $blog['title'],
    "description" => $blog['excerpt'],
    "image" => $blog['featured_image'] ? $blog['featured_image'] : "https://ahmedayan.com/logo.png",
    "author" => [
        "@type" => "Person",
        "name" => $blog['author'],
        "url" => "https://ahmedayan.com"
    ],
    "publisher" => [
        "@type" => "Person",
        "name" => "Ahmed Ayan",
        "logo" => [
            "@type" => "ImageObject",
            "url" => "https://ahmedayan.com/logo.png"
        ]
    ],
    "datePublished" => $blog['created_at'],
    "dateModified" => $blog['updated_at'],
    "mainEntityOfPage" => [
        "@type" => "WebPage",
        "@id" => "https://ahmedayan.com/blog-post.php?slug=" . urlencode($slug)
    ]
];

// Calculate reading time
function calculateReadingTime($content) {
    $word_count = str_word_count(strip_tags($content));
    $reading_time = ceil($word_count / 200); // Average reading speed: 200 words per minute
    return $reading_time;
}

$reading_time = calculateReadingTime($blog['content']);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
    <meta name="theme-color" content="#00d4aa">
    
    <!-- SEO Meta Tags -->
    <title><?php echo htmlspecialchars($blog['title']); ?> | Ahmed Ayan</title>
    <meta name="description" content="<?php echo htmlspecialchars($blog['meta_description'] ?: $blog['excerpt']); ?>">
    <meta name="keywords" content="<?php echo htmlspecialchars($blog['keywords']); ?>">
    <meta name="author" content="<?php echo htmlspecialchars($blog['author']); ?>">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="https://ahmedayan.com/blog-post.php?slug=<?php echo urlencode($slug); ?>">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="https://ahmedayan.com/blog-post.php?slug=<?php echo urlencode($slug); ?>">
    <meta property="og:title" content="<?php echo htmlspecialchars($blog['title']); ?>">
    <meta property="og:description" content="<?php echo htmlspecialchars($blog['excerpt']); ?>">
    <meta property="og:image" content="<?php echo $blog['featured_image'] ?: 'https://ahmedayan.com/logo.png'; ?>">
    <meta property="article:published_time" content="<?php echo $blog['created_at']; ?>">
    <meta property="article:modified_time" content="<?php echo $blog['updated_at']; ?>">
    <meta property="article:author" content="<?php echo htmlspecialchars($blog['author']); ?>">
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="https://ahmedayan.com/blog-post.php?slug=<?php echo urlencode($slug); ?>">
    <meta property="twitter:title" content="<?php echo htmlspecialchars($blog['title']); ?>">
    <meta property="twitter:description" content="<?php echo htmlspecialchars($blog['excerpt']); ?>">
    <meta property="twitter:image" content="<?php echo $blog['featured_image'] ?: 'https://ahmedayan.com/logo.png'; ?>">
    
    <!-- Favicon -->
    <link rel="icon" type="image/png" href="favicon.png">
    <link rel="shortcut icon" type="image/png" href="favicon.png">
    <link rel="apple-touch-icon" href="favicon.png">
    
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-XZH7XYBQ4X"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());

      gtag('config', 'G-XZH7XYBQ4X');
    </script>
    
    <!-- Structured Data -->
    <script type="application/ld+json">
        <?php echo json_encode($structuredData, JSON_PRETTY_PRINT); ?>
    </script>
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="blog.css">
    <link rel="stylesheet" href="blog-post.css">
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar" id="navbar">
        <div class="nav-container">
            <div class="nav-logo">
                <a href="index.html">
                    <img src="logo.png" alt="Ahmed Ayan" class="nav-logo-img">
                    <div class="nav-logo-glow"></div>
                </a>
            </div>
            <ul class="nav-menu" id="nav-menu" role="navigation">
                <li class="nav-item"><a href="index.html#home" class="nav-link">Home</a></li>
                <li class="nav-item"><a href="index.html#about" class="nav-link">About</a></li>
                <li class="nav-item"><a href="index.html#skills" class="nav-link">Skills</a></li>
                <li class="nav-item"><a href="index.html#projects" class="nav-link">Projects</a></li>
                <li class="nav-item"><a href="blog.php" class="nav-link">Blog</a></li>
                <li class="nav-item"><a href="index.html#contact" class="nav-link">Contact</a></li>
            </ul>
            <div class="mobile-menu-toggle" id="mobile-menu-toggle" role="button" aria-label="Toggle navigation menu">
                <div class="hamburger-box">
                    <div class="hamburger-inner"></div>
                </div>
            </div>
        </div>
    </nav>

    <!-- Blog Post Header -->
    <article class="blog-post">
        <header class="blog-post-header">
            <div class="container">
                <nav class="breadcrumb">
                    <a href="index.html">Home</a>
                    <span>/</span>
                    <a href="blog.php">Blog</a>
                    <span>/</span>
                    <span><?php echo htmlspecialchars($blog['title']); ?></span>
                </nav>
                
                <h1 class="blog-post-title"><?php echo htmlspecialchars($blog['title']); ?></h1>
                
                <div class="blog-post-meta">
                    <div class="meta-item">
                        <i class="fas fa-calendar"></i>
                        <time datetime="<?php echo $blog['created_at']; ?>">
                            <?php echo date('F j, Y', strtotime($blog['created_at'])); ?>
                        </time>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-user"></i>
                        <span><?php echo htmlspecialchars($blog['author']); ?></span>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-clock"></i>
                        <span><?php echo $reading_time; ?> min read</span>
                    </div>
                </div>
                
                <?php if ($blog['featured_image']): ?>
                    <div class="blog-post-image">
                        <img src="<?php echo htmlspecialchars($blog['featured_image']); ?>" 
                             alt="<?php echo htmlspecialchars($blog['title']); ?>"
                             loading="lazy">
                    </div>
                <?php endif; ?>
            </div>
        </header>
        
        <div class="blog-post-content">
            <div class="container">
                <div class="content-wrapper">
                    <div class="blog-content">
                        <?php echo $blog['content']; ?>
                    </div>
                    
                    <!-- Social Sharing -->
                    <div class="social-sharing">
                        <h4>Share this article</h4>
                        <div class="sharing-buttons">
                            <a href="https://twitter.com/intent/tweet?text=<?php echo urlencode($blog['title']); ?>&url=<?php echo urlencode('https://ahmedayan.com/blog-post.php?slug=' . $slug); ?>" 
                               target="_blank" class="share-btn twitter" aria-label="Share on Twitter">
                                <i class="fab fa-twitter"></i>
                                <span>Twitter</span>
                            </a>
                            <a href="https://www.facebook.com/sharer/sharer.php?u=<?php echo urlencode('https://ahmedayan.com/blog-post.php?slug=' . $slug); ?>" 
                               target="_blank" class="share-btn facebook" aria-label="Share on Facebook">
                                <i class="fab fa-facebook-f"></i>
                                <span>Facebook</span>
                            </a>
                            <a href="https://www.linkedin.com/sharing/share-offsite/?url=<?php echo urlencode('https://ahmedayan.com/blog-post.php?slug=' . $slug); ?>" 
                               target="_blank" class="share-btn linkedin" aria-label="Share on LinkedIn">
                                <i class="fab fa-linkedin-in"></i>
                                <span>LinkedIn</span>
                            </a>
                            <button class="share-btn copy-link" onclick="copyToClipboard()" aria-label="Copy link">
                                <i class="fas fa-link"></i>
                                <span>Copy Link</span>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Tags -->
                    <?php if ($blog['keywords']): ?>
                        <div class="blog-tags">
                            <h4>Tags</h4>
                            <div class="tags-list">
                                <?php 
                                $keywords = array_map('trim', explode(',', $blog['keywords']));
                                foreach ($keywords as $keyword): 
                                ?>
                                    <span class="tag"><?php echo htmlspecialchars($keyword); ?></span>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </article>
    
    <!-- Navigation -->
    <nav class="blog-navigation">
        <div class="container">
            <a href="blog.php" class="btn btn-secondary">
                <i class="fas fa-arrow-left"></i>
                <span>Back to Blog</span>
            </a>
            <div class="nav-spacer"></div>
            <a href="index.html#contact" class="btn btn-primary">
                <span>Get In Touch</span>
                <i class="fas fa-arrow-right"></i>
            </a>
        </div>
    </nav>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <h1 class="footer-name">Ahmed Ayan</h1>
                <p class="footer-message">Thank you for reading ❤️</p>
            </div>
        </div>
    </footer>

    <script>
        function copyToClipboard() {
            const url = window.location.href;
            navigator.clipboard.writeText(url).then(function() {
                const btn = document.querySelector('.copy-link');
                const originalText = btn.querySelector('span').textContent;
                btn.querySelector('span').textContent = 'Copied!';
                btn.querySelector('i').className = 'fas fa-check';
                
                setTimeout(() => {
                    btn.querySelector('span').textContent = originalText;
                    btn.querySelector('i').className = 'fas fa-link';
                }, 2000);
            });
        }
    </script>
    <script src="script.js"></script>
</body>
</html> 