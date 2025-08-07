<?php
// Database configuration
$db_file = 'blog.db';

// Initialize SQLite database
try {
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create blogs table if it doesn't exist
    $pdo->exec("CREATE TABLE IF NOT EXISTS blogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        featured_image TEXT,
        meta_description TEXT,
        keywords TEXT,
        author TEXT DEFAULT 'Ahmed Ayan',
        status TEXT DEFAULT 'published',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
} catch(PDOException $e) {
    die("Database error: " . $e->getMessage());
}

// Fetch published blogs
try {
    $stmt = $pdo->prepare("SELECT * FROM blogs WHERE status = 'published' ORDER BY created_at DESC");
    $stmt->execute();
    $blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    $blogs = [];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
    <meta name="theme-color" content="#00d4aa">
    <title>Blog - Ahmed Ayan | Tech Insights & Development Tips</title>
    <meta name="description" content="Read the latest insights on web development, mobile apps, SEO, and tech trends by Ahmed Ayan - 16-year-old full stack developer from Pakistan.">
    <meta name="keywords" content="web development blog, tech blog, programming tips, SEO tips, mobile development, Ahmed Ayan blog">
    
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
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="blog.css">
</head>
<body>
    <!-- Particle Background -->
    <div class="particles-container">
        <canvas id="particles"></canvas>
    </div>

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
                <li class="nav-item"><a href="index.html#support" class="nav-link">Support</a></li>
                <li class="nav-item"><a href="index.html#contact" class="nav-link">Contact</a></li>
                <li class="nav-item"><a href="blog.php" class="nav-link active">Blog</a></li>
            </ul>
            <div class="mobile-menu-toggle" id="mobile-menu-toggle" role="button" aria-label="Toggle navigation menu">
                <div class="hamburger-box">
                    <div class="hamburger-inner"></div>
                </div>
            </div>
        </div>
    </nav>

    <!-- Blog Header -->
    <section class="blog-header">
        <div class="container">
            <div class="blog-header-content">
                <h1 class="blog-title">Tech Blog</h1>
                <p class="blog-subtitle">Insights, tutorials, and thoughts on modern web development</p>
                <div class="blog-stats">
                    <div class="stat-item">
                        <span class="stat-number"><?php echo count($blogs); ?></span>
                        <span class="stat-label">Articles</span>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Blog Content -->
    <section class="blog-content">
        <div class="container">
            <?php if (empty($blogs)): ?>
                <div class="no-blogs">
                    <div class="no-blogs-icon">
                        <i class="fas fa-blog"></i>
                    </div>
                    <h3>No Blog Posts Yet</h3>
                    <p>Check back soon for amazing content about web development, mobile apps, and tech trends!</p>
                    <a href="dashboard.php" class="btn btn-primary">
                        <span>Create First Post</span>
                        <i class="fas fa-plus"></i>
                    </a>
                </div>
            <?php else: ?>
                <div class="blog-grid">
                    <?php foreach ($blogs as $blog): ?>
                        <article class="blog-card">
                            <?php if ($blog['featured_image']): ?>
                                <div class="blog-card-image">
                                    <img src="<?php echo htmlspecialchars($blog['featured_image']); ?>" 
                                         alt="<?php echo htmlspecialchars($blog['title']); ?>"
                                         loading="lazy">
                                    <div class="blog-card-overlay">
                                        <a href="blog-post.php?slug=<?php echo urlencode($blog['slug']); ?>" class="read-more-link">
                                            <i class="fas fa-arrow-right"></i>
                                        </a>
                                    </div>
                                </div>
                            <?php endif; ?>
                            <div class="blog-card-content">
                                <div class="blog-meta">
                                    <span class="blog-date">
                                        <i class="fas fa-calendar"></i>
                                        <?php echo date('M j, Y', strtotime($blog['created_at'])); ?>
                                    </span>
                                    <span class="blog-author">
                                        <i class="fas fa-user"></i>
                                        <?php echo htmlspecialchars($blog['author']); ?>
                                    </span>
                                </div>
                                <h3 class="blog-card-title">
                                    <a href="blog-post.php?slug=<?php echo urlencode($blog['slug']); ?>">
                                        <?php echo htmlspecialchars($blog['title']); ?>
                                    </a>
                                </h3>
                                <p class="blog-card-excerpt">
                                    <?php echo htmlspecialchars($blog['excerpt']); ?>
                                </p>
                                <a href="blog-post.php?slug=<?php echo urlencode($blog['slug']); ?>" class="read-more">
                                    Read More <i class="fas fa-arrow-right"></i>
                                </a>
                            </div>
                        </article>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>
    </section>

    <!-- Admin Access -->
    <div class="admin-access">
        <a href="dashboard.php" class="admin-btn" title="Admin Dashboard">
            <i class="fas fa-cog"></i>
        </a>
    </div>

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <h1 class="footer-name">Ahmed Ayan</h1>
                <p class="footer-message">Thank you for reading ❤️</p>
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html> 