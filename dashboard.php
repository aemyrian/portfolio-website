<?php
session_start();

// Load configuration
$config = require_once 'config.php';

// Simple admin authentication (you should implement proper authentication)
$admin_password = 'ahmed2024'; // Change this to a secure password
$is_authenticated = isset($_SESSION['admin_authenticated']) && $_SESSION['admin_authenticated'] === true;

if (isset($_POST['login'])) {
    if ($_POST['password'] === $admin_password) {
        $_SESSION['admin_authenticated'] = true;
        $is_authenticated = true;
    } else {
        $login_error = 'Invalid password';
    }
}

if (isset($_POST['logout'])) {
    session_destroy();
    header('Location: dashboard.php');
    exit;
}

// Database configuration
$db_file = $config['database']['file'];

if ($is_authenticated) {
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
        
        // Include AI functions
        require_once 'ai-functions.php';
        
        // Handle AI blog generation
        if (isset($_POST['generate_blog'])) {
            $topic = $_POST['topic'] ?? '';
            $keywords = $_POST['keywords'] ?? '';
            $style = $_POST['style'] ?? 'technical';
            
            if (!empty($topic)) {
                try {
                    $generated_content = generateBlogWithAI($topic, $keywords, $style, $config);
                    if ($generated_content) {
                        $success_message = 'AI blog post generated successfully! Review the content below and publish when ready.';
                    }
                } catch (Exception $e) {
                    $error_message = 'AI Generation Error: ' . $e->getMessage();
                }
            } else {
                $error_message = 'Please enter a topic to generate content.';
            }
        }
        
        // Handle manual blog creation/editing
        if (isset($_POST['save_blog'])) {
            $title = $_POST['title'] ?? '';
            $content = $_POST['content'] ?? '';
            $excerpt = $_POST['excerpt'] ?? '';
            $keywords = $_POST['keywords'] ?? '';
            $meta_description = $_POST['meta_description'] ?? '';
            $featured_image = $_POST['featured_image'] ?? '';
            $status = $_POST['status'] ?? 'draft';
            
            if (!empty($title) && !empty($content)) {
                $slug = generateSlug($title);
                
                try {
                    $stmt = $pdo->prepare("INSERT INTO blogs (title, slug, excerpt, content, featured_image, meta_description, keywords, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                    $stmt->execute([$title, $slug, $excerpt, $content, $featured_image, $meta_description, $keywords, $status]);
                    $success_message = 'Blog post saved successfully!';
                } catch(PDOException $e) {
                    $error_message = 'Error saving blog post: ' . $e->getMessage();
                }
            }
        }
        
        // Fetch existing blogs
        $stmt = $pdo->prepare("SELECT * FROM blogs ORDER BY created_at DESC");
        $stmt->execute();
        $blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
    } catch(PDOException $e) {
        $error_message = 'Database error: ' . $e->getMessage();
    }
}

function generateSlug($title) {
    return strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title), '-'));
}

$generated_content = $generated_content ?? null;
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blog Dashboard - Ahmed Ayan</title>
    <link rel="icon" type="image/png" href="favicon.png">
    
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-XZH7XYBQ4X"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());

      gtag('config', 'G-XZH7XYBQ4X');
    </script>
    
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="dashboard.css">
</head>
<body>
    <?php if (!$is_authenticated): ?>
        <!-- Login Form -->
        <div class="login-container">
            <div class="login-form">
                <div class="login-header">
                    <i class="fas fa-lock"></i>
                    <h2>Admin Access</h2>
                    <p>Enter password to access the blog dashboard</p>
                </div>
                
                <?php if (isset($login_error)): ?>
                    <div class="alert alert-error">
                        <i class="fas fa-exclamation-circle"></i>
                        <?php echo $login_error; ?>
                    </div>
                <?php endif; ?>
                
                <form method="POST">
                    <div class="form-group">
                        <input type="password" name="password" id="password" required>
                        <label for="password">Password</label>
                    </div>
                    <button type="submit" name="login" class="btn btn-primary">
                        <i class="fas fa-sign-in-alt"></i>
                        Login
                    </button>
                </form>
            </div>
        </div>
    <?php else: ?>
        <!-- Dashboard -->
        <div class="dashboard">
            <nav class="dashboard-nav">
                <div class="nav-brand">
                    <a href="index.html">
                        <img src="logo.png" alt="Ahmed Ayan">
                    </a>
                    <h3>Blog Dashboard</h3>
                </div>
                <div class="nav-actions">
                    <a href="blog.php" class="btn btn-secondary">
                        <i class="fas fa-eye"></i>
                        View Blog
                    </a>
                    <form method="POST" style="display: inline;">
                        <button type="submit" name="logout" class="btn btn-outline">
                            <i class="fas fa-sign-out-alt"></i>
                            Logout
                        </button>
                    </form>
                </div>
            </nav>
            
            <div class="dashboard-content">
                <div class="dashboard-grid">
                    <!-- AI Blog Generator -->
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3><i class="fas fa-robot"></i> AI Blog Generator</h3>
                            <p>Generate SEO-optimized blog posts with real AI</p>
                        </div>
                        
                        <?php if (isset($success_message)): ?>
                            <div class="alert alert-success">
                                <i class="fas fa-check-circle"></i>
                                <?php echo $success_message; ?>
                            </div>
                        <?php endif; ?>
                        
                        <?php if (isset($error_message)): ?>
                            <div class="alert alert-error">
                                <i class="fas fa-exclamation-circle"></i>
                                <?php echo $error_message; ?>
                            </div>
                        <?php endif; ?>
                        
                        <form method="POST" class="ai-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="topic">Blog Topic</label>
                                    <input type="text" name="topic" id="topic" placeholder="e.g., React Hooks, Node.js Performance, SEO Best Practices" required>
                                </div>
                                <div class="form-group">
                                    <label for="style">Content Style</label>
                                    <select name="style" id="style">
                                        <option value="technical">Technical Guide</option>
                                        <option value="tutorial">Step-by-Step Tutorial</option>
                                        <option value="trends">Industry Trends</option>
                                        <option value="tips">Tips & Tricks</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="keywords">Target Keywords</label>
                                <input type="text" name="keywords" id="keywords" placeholder="web development, react, javascript, SEO, programming">
                            </div>
                            <button type="submit" name="generate_blog" class="btn btn-primary">
                                <i class="fas fa-magic"></i>
                                Generate AI Blog Post
                            </button>
                        </form>
                        
                        <!-- API Status Indicator -->
                        <div class="api-status">
                            <small>
                                <i class="fas fa-info-circle"></i>
                                Make sure to configure your OpenAI API key in config.php
                            </small>
                        </div>
                    </div>
                    
                    <!-- Blog Editor -->
                    <div class="dashboard-card full-width">
                        <div class="card-header">
                            <h3><i class="fas fa-edit"></i> Blog Editor</h3>
                            <p>Edit and publish your AI-generated content</p>
                        </div>
                        
                        <form method="POST" class="blog-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="title">Title</label>
                                    <input type="text" name="title" id="title" placeholder="Enter blog title" 
                                           value="<?php echo htmlspecialchars($generated_content['title'] ?? ''); ?>" required>
                                </div>
                                <div class="form-group">
                                    <label for="status">Status</label>
                                    <select name="status" id="status">
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="excerpt">Excerpt</label>
                                <textarea name="excerpt" id="excerpt" rows="3" placeholder="Brief description of the blog post"><?php echo htmlspecialchars($generated_content['excerpt'] ?? ''); ?></textarea>
                            </div>
                            
                            <div class="form-group">
                                <label for="content">Content</label>
                                <textarea name="content" id="content" rows="20" placeholder="Your AI-generated content will appear here..."><?php echo $generated_content['content'] ?? ''; ?></textarea>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="featured_image">Featured Image URL</label>
                                    <input type="url" name="featured_image" id="featured_image" placeholder="AI-generated or custom image URL"
                                           value="<?php echo htmlspecialchars($generated_content['featured_image'] ?? ''); ?>">
                                </div>
                                <div class="form-group">
                                    <label for="keywords">Keywords</label>
                                    <input type="text" name="keywords" id="keyword_field" placeholder="web development, SEO, programming"
                                           value="<?php echo htmlspecialchars($generated_content['keywords'] ?? ''); ?>">
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="meta_description">Meta Description</label>
                                <textarea name="meta_description" id="meta_description" rows="2" placeholder="SEO meta description (150-160 characters)"><?php echo htmlspecialchars($generated_content['meta_description'] ?? ''); ?></textarea>
                            </div>
                            
                            <!-- Content Stats -->
                            <?php if (isset($generated_content['word_count'])): ?>
                                <div class="content-stats">
                                    <div class="stat">
                                        <i class="fas fa-file-word"></i>
                                        <span><?php echo $generated_content['word_count']; ?> words</span>
                                    </div>
                                    <div class="stat">
                                        <i class="fas fa-clock"></i>
                                        <span><?php echo $generated_content['reading_time']; ?> min read</span>
                                    </div>
                                </div>
                            <?php endif; ?>
                            
                            <div class="form-actions">
                                <button type="submit" name="save_blog" class="btn btn-primary">
                                    <i class="fas fa-save"></i>
                                    Save Blog Post
                                </button>
                                <button type="button" class="btn btn-secondary" onclick="previewBlog()">
                                    <i class="fas fa-eye"></i>
                                    Preview
                                </button>
                                <button type="button" class="btn btn-outline" onclick="analyzeSEO()">
                                    <i class="fas fa-search"></i>
                                    SEO Analysis
                                </button>
                            </div>
                        </form>
                    </div>
                    
                    <!-- Existing Blogs -->
                    <div class="dashboard-card full-width">
                        <div class="card-header">
                            <h3><i class="fas fa-list"></i> Existing Blog Posts</h3>
                            <p>Manage your published content</p>
                        </div>
                        
                        <div class="blogs-table">
                            <?php if (!empty($blogs)): ?>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Status</th>
                                            <th>Created</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <?php foreach ($blogs as $blog): ?>
                                            <tr>
                                                <td>
                                                    <strong><?php echo htmlspecialchars($blog['title']); ?></strong>
                                                    <br>
                                                    <small><?php echo htmlspecialchars(substr($blog['excerpt'], 0, 100)); ?>...</small>
                                                </td>
                                                <td>
                                                    <span class="status-badge status-<?php echo $blog['status']; ?>">
                                                        <?php echo ucfirst($blog['status']); ?>
                                                    </span>
                                                </td>
                                                <td><?php echo date('M j, Y', strtotime($blog['created_at'])); ?></td>
                                                <td>
                                                    <a href="blog-post.php?slug=<?php echo urlencode($blog['slug']); ?>" class="btn-small" target="_blank">
                                                        <i class="fas fa-eye"></i>
                                                    </a>
                                                    <button class="btn-small" onclick="editBlog(<?php echo $blog['id']; ?>)">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        <?php endforeach; ?>
                                    </tbody>
                                </table>
                            <?php else: ?>
                                <div class="empty-state">
                                    <i class="fas fa-blog"></i>
                                    <h4>No blog posts yet</h4>
                                    <p>Start by generating your first AI-powered blog post above!</p>
                                </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    <?php endif; ?>
    
    <script src="dashboard.js"></script>
</body>
</html> 