# Portfolio Website

A modern, responsive portfolio website built with PHP, HTML, CSS, and JavaScript.

## Features

- **Responsive Design**: Works seamlessly across desktop, tablet, and mobile devices
- **Blog System**: Integrated blog functionality with PHP backend
- **Contact Form**: Interactive contact form for visitor inquiries
- **Dashboard**: Admin dashboard for content management
- **Modern UI**: Clean and professional design with smooth animations
- **SEO Optimized**: Includes sitemap.xml and robots.txt for search engine optimization

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: PHP
- **Database**: SQLite (for blog and contact management)
- **Styling**: Custom CSS with modern design principles

## File Structure

```
├── index.html          # Main portfolio page
├── blog.php           # Blog listing page
├── blog-post.php      # Individual blog post template
├── contact.php        # Contact form page
├── dashboard.php      # Admin dashboard
├── config.php         # Configuration file (excluded from git)
├── ai-functions.php   # AI-related functionality
├── style.css          # Main stylesheet
├── blog.css           # Blog-specific styles
├── blog-post.css      # Blog post styles
├── dashboard.css      # Dashboard styles
├── script.js          # Main JavaScript file
├── dashboard.js       # Dashboard JavaScript
├── logo.png           # Site logo
├── favicon.png        # Favicon
├── sitemap.xml        # SEO sitemap
└── robots.txt         # Search engine directives
```

## Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/portfolio-website.git
   cd portfolio-website
   ```

2. **Configure the environment**:
   - Copy `config.php.example` to `config.php` (if available)
   - Update database settings and other configurations in `config.php`

3. **Set up a local web server**:
   - Use XAMPP, WAMP, or any PHP-enabled web server
   - Place the files in your web server's document root
   - Ensure PHP has write permissions for database files

4. **Access the website**:
   - Open your browser and navigate to `http://localhost/portfolio-website`
   - For the admin dashboard: `http://localhost/portfolio-website/dashboard.php`

## Customization

- **Styling**: Modify `style.css` for main design changes
- **Content**: Update `index.html` for portfolio content
- **Blog**: Use the dashboard to manage blog posts
- **Configuration**: Edit `config.php` for database and other settings

## Deployment

This website can be deployed to any web hosting service that supports PHP:
- Shared hosting providers
- VPS hosting
- Cloud platforms (AWS, Google Cloud, etc.)

## License

This project is open source and available under the [MIT License](LICENSE).

## Contact

For questions or support, please open an issue on GitHub or contact the developer. 