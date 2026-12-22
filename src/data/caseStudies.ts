export type TextSegment =
  | string
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string };

export type RichParagraph = string | TextSegment[];

export interface CaseStudyCodeBlock {
  label: string;
  code: string;
}

export interface CaseStudySection {
  heading: string;
  paragraphs?: RichParagraph[];
  bullets?: RichParagraph[];
  codeBlock?: CaseStudyCodeBlock;
}

export interface CaseStudyExample {
  label: string;
  title: string;
  description: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface CaseStudyPost {
  slug: string;
  index: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  tags: string[];
  intro: string;
  sections: CaseStudySection[];
  example?: CaseStudyExample;
}

export const CASE_STUDY_POSTS: CaseStudyPost[] = [
  {
    slug: "custom-wordpress-themes-vs-page-builders",
    index: "01",
    category: "Custom Themes",
    readTime: "3 min read",
    title:
      "Why I Build Custom WordPress Themes Instead of Using Page Builders",
    excerpt:
      "Page builders get a website online quickly. The trouble can start later, when the business wants the site to be faster, more consistent or easier to maintain.",
    tags: ["WordPress", "ACF", "PHP"],
    intro:
      "Page builders get a website online quickly. You drag, drop and publish. The trouble can start later, when the business wants the site to be faster, more consistent or easier to maintain.",
    sections: [
      {
        heading: "What a custom theme changes",
        paragraphs: [
          "A custom theme is built around one business. It includes the layouts and features that site needs, with less of the extra code a general-purpose builder often carries. That gives more control over loading speed and page structure.",
          "It also changes editing. With Advanced Custom Fields (ACF), the team fills in clear fields for headings, images and text. The design stays intact, even when several people update the site.",
        ],
      },
      {
        heading: "When a page builder is the better choice",
        paragraphs: [
          "A builder makes sense when the budget is small, the deadline is close or the page is temporary. It also suits owners who want to change layouts themselves.",
          "A custom theme costs more time at the start, and new layouts usually need a developer.",
        ],
      },
      {
        heading: "My approach",
        paragraphs: [
          "I ask three questions: How long will this site be used? Who will edit it? How much will it grow? If it's a long-term business website, I usually recommend a custom theme.",
        ],
      },
    ],
    example: {
      label: "In Practice",
      title: "Custom ACF Themes for Agency & B2B Builds",
      description:
        "Across agency builds at Honeycomb and Supercode Design, translating Figma designs into custom themes with Custom Post Types, Taxonomies, WP_Query templates, and structured ACF fields let editors update copy and media safely through form fields—keeping layouts consistent across every page without page-builder bloat.",
    },
  },
  {
    slug: "reusable-components-for-business-websites",
    index: "02",
    category: "Components",
    readTime: "3 min read",
    title: "Build Once, Reuse Everywhere: Components for Business Websites",
    excerpt:
      "A business website rarely stays the same. Reusable sections let teams launch new services and campaigns faster while keeping every page visually consistent.",
    tags: ["ACF Flexible", "React", "Next.js"],
    intro:
      "A business website rarely stays the same. New services, campaigns and locations all need pages. Designing each one from zero is slow, and the results start to look different from each other.",
    sections: [
      {
        heading: "What a component is",
        paragraphs: [
          "A component is a reusable section, such as a hero banner, a service grid, testimonials or a contact block. Each has a set design and editable content. Pages are assembled from these pieces.",
          "In WordPress, ACF Flexible Content lets editors add and reorder sections. In React and Next.js, each section can be its own component.",
        ],
      },
      {
        heading: "Why it helps a business",
        paragraphs: [
          "New pages take less time because the parts already exist. The design stays consistent. A fix made to a shared component applies wherever it's used.",
        ],
      },
      {
        heading: "What to watch",
        paragraphs: [
          "Components need planning. Too few makes pages look repetitive, while too many options makes editing confusing. Start with the sections the business uses most, then add others when there's a real need.",
        ],
      },
    ],
    example: {
      label: "In Practice",
      title: "ACF Component Generator",
      description:
        "Creating multi-section themes with ACF Flexible Content still meant setting up the same PHP template, stylesheet, and JavaScript hook files by hand. Building the ACF Component Generator automated that module scaffolding under a consistent naming convention—cutting repetitive setup work across custom theme builds.",
      linkUrl: "https://github.com/Robert-singh-dev/acf-component-generator",
      linkLabel: "View ACF Component Generator",
    },
  },
  {
    slug: "headless-cms-or-traditional-wordpress",
    index: "03",
    category: "Architecture",
    readTime: "3 min read",
    title:
      "Headless CMS or Traditional WordPress: Which Does Your Business Need?",
    excerpt:
      "In traditional WordPress, one system stores and displays your website. In a headless setup, WordPress manages content while Next.js handles the frontend via API.",
    tags: ["Headless WP", "Next.js", "REST API"],
    intro:
      "In traditional WordPress, one system stores your content and displays your website. In a headless setup, WordPress stores the content, and a separate frontend such as Next.js displays it, getting the data through an API.",
    sections: [
      {
        heading: "Why go headless",
        paragraphs: [
          "Developers have more freedom over the design and interactions. Pages can be prebuilt or cached for fast loading. The same content can also feed an app or another website. Your team can keep editing in WordPress.",
        ],
      },
      {
        heading: "What it costs",
        paragraphs: [
          "There are two parts to host and maintain. Previews, forms and SEO settings may need extra development, and many plugins that change the public site won't work automatically.",
        ],
      },
      {
        heading: "Which to choose",
        paragraphs: [
          "Traditional WordPress suits most brochure sites and blogs, especially with a limited budget. Headless is worth considering when you need rich interactions, several platforms or more control over performance. It doesn't guarantee a faster site; that depends on how it's built.",
        ],
      },
    ],
    example: {
      label: "In Practice",
      title: "Honeycomb Frontend Migration",
      description:
        "Honeycomb Frontend moved a traditional WordPress agency website to a decoupled Next.js and TypeScript frontend deployed on Vercel, keeping WordPress and ACF Flexible Content as the editorial backend. Key challenges included mapping flexible layouts cleanly over the REST API, replacing standard theme image output with next/image, and supporting dynamic routes without relying on frontend WordPress plugins.",
      linkUrl: "https://github.com/Robert-singh-dev/honeycomb-frontend",
      linkLabel: "View Honeycomb Frontend Repository",
    },
  },
  {
    slug: "wordpress-security-checks-for-business-websites",
    index: "04",
    category: "Security",
    readTime: "3 min read",
    title:
      "WordPress Best Practices: The Security Checks I Use on Business Websites",
    excerpt:
      "Security isn't one plugin. Using OWASP guidance to harden setup, logins, forms, data exposure, and ongoing maintenance on production WordPress sites.",
    tags: ["WordPress", "OWASP", "Security"],
    intro:
      "Security isn't one plugin. I use OWASP guidance to check the parts of a WordPress site that matter: code, plugins, logins, forms and server settings.",
    sections: [
      {
        heading: "Secure the setup",
        bullets: [
          [
            "Generate unique ",
            {
              type: "link",
              text: "security keys and salts",
              href: "https://api.wordpress.org/secret-key/1.1/salt/",
            },
            ", add them to ",
            { type: "code", text: "wp-config.php" },
            " and keep them private.",
          ],
          "Turn off debug mode on the live site.",
          [
            "Disable the dashboard file editor with ",
            { type: "code", text: "define('DISALLOW_FILE_EDIT', true);" },
            ".",
          ],
          "Disable directory listing and remove the WordPress version tag.",
        ],
      },
      {
        heading: "Protect logins",
        bullets: [
          'Use strong passwords and no default "admin" account.',
          "Limit repeated login attempts and keep error messages generic.",
          "Change the login address with WPS Hide Login as an extra layer.",
        ],
      },
      {
        heading: "Test forms and inputs",
        paragraphs: [
          "Check contact forms, search, comments and URL parameters for script and SQL injection. Sanitize input, escape output and use prepared database queries. Protect logged-in actions with nonces and permission checks.",
        ],
      },
      {
        heading: "Protect data",
        paragraphs: [
          [
            "Use HTTPS everywhere, keep secrets out of page source and check that the REST API exposes only public information. Set ",
            { type: "code", text: "Secure" },
            ", ",
            { type: "code", text: "HttpOnly" },
            " and ",
            { type: "code", text: "SameSite" },
            " on sensitive cookies where compatible.",
          ],
        ],
      },
      {
        heading: "Maintain the site",
        paragraphs: [
          "Update WordPress, themes and plugins, keep tested backups and repeat the checks after major changes.",
        ],
      },
    ],
    example: {
      label: "Audit Workflow",
      title: "OWASP ZAP & Pre-Launch Verification",
      description:
        "Before handing off a custom WordPress build, I verify configuration hardening, login protection, form input handling, cookie attributes, and REST API endpoints alongside OWASP ZAP scans—re-testing any open items after plugin updates or major template changes.",
    },
  },
  {
    slug: "bilingual-wordpress-multisite-without-translation-plugin",
    index: "05",
    category: "Multisite",
    readTime: "5 min read",
    title:
      "Bilingual WordPress Without a Translation Plugin: Separate Dashboards via Multisite",
    excerpt:
      "Removing WPML and building an English & French website using native WordPress Multisite—giving each language its own dedicated admin dashboard under one installation.",
    tags: ["WordPress", "Multisite", "PHP", "ACF"],
    intro:
      "Multilingual plugins like WPML often add database overhead, plugin conflicts, and tangled single-dashboard workflows. Instead of relying on a translation plugin, I architected a bilingual English and French setup using native WordPress Multisite—giving each language its own independent dashboard and content database tables under a single WordPress codebase.",
    sections: [
      {
        heading: "Why replace a translation plugin with Multisite",
        paragraphs: [
          "On single-site plugin setups, editors juggle language flags, duplicated ACF fields, and plugin-specific translation layers inside one crowded admin panel. When teams want clean editorial separation between English and French versions—including independent menus, forms, and media—a translation plugin can become harder to maintain than the site itself.",
          [
            "By removing WPML and enabling WordPress Multisite in subdirectory mode (",
            { type: "code", text: "/" },
            " for English and ",
            { type: "code", text: "/fr/" },
            " for French), each language runs as its own isolated site (",
            { type: "code", text: "Site ID 1" },
            " and ",
            { type: "code", text: "Site ID 2" },
            ") inside one shared theme and plugin installation.",
          ],
        ],
      },
      {
        heading: "Setting up the subdirectory network",
        paragraphs: [
          [
            "Multisite was enabled in ",
            { type: "code", text: "wp-config.php" },
            " via ",
            { type: "code", text: "WP_ALLOW_MULTISITE" },
            ", configured through Network Setup as a subdirectory network, and wired with Multisite-compatible ",
            { type: "code", text: ".htaccess" },
            " routing rules. Cloning the English site generated separate ",
            { type: "code", text: "wp_2_*" },
            " database tables for the French site, keeping pages, settings, and forms strictly separated.",
          ],
        ],
        codeBlock: {
          label: "wp-config.php — Subdirectory Multisite Constants",
          code: `define( 'WP_ALLOW_MULTISITE', true );
define( 'MULTISITE', true );
define( 'SUBDOMAIN_INSTALL', false );
define( 'SITE_ID_CURRENT_SITE', 1 );
define( 'BLOG_ID_CURRENT_SITE', 1 );`,
        },
        bullets: [
          [
            "Separate ",
            { type: "code", text: "/wp-admin/" },
            " (English) and ",
            { type: "code", text: "/fr/wp-admin/" },
            " (French) dashboards so edits in one language never overwrite the other.",
          ],
          "Network-enabled the custom theme alongside core ACF Pro, Contact Form 7, Yoast SEO, WP Mail SMTP, and Safe SVG plugins.",
          "Configured dedicated French Contact Form 7 forms, validation messages, and localized site language settings inside the French dashboard.",
        ],
      },
      {
        heading: "Custom bilingual features in functions.php",
        paragraphs: [
          "To bridge both sites seamlessly without a third-party translation plugin, I built lightweight custom Multisite helpers directly in the theme:",
        ],
        bullets: [
          [
            "Floating ",
            { type: "code", text: "EN | FR" },
            " language switcher anchored at the bottom-right corner with clean URL mapping between matching English and French pages.",
          ],
          [
            "Automated ",
            { type: "code", text: "hreflang" },
            " output in ",
            { type: "code", text: "<head>" },
            " so search engines index both language versions accurately.",
          ],
          [
            "Multisite-safe asset and AJAX routing using ",
            { type: "code", text: "content_url()" },
            " and dynamic ",
            { type: "code", text: "window.ajaxurl" },
            " resolution across subdirectories.",
          ],
          [
            "Dynamic Contact Form 7 recipient routing for French submissions and cross-site synchronization of shared ",
            { type: "code", text: "program_spots" },
            " data between English and French sites.",
          ],
          [
            "Targeted French UI string translations via WordPress ",
            { type: "code", text: "gettext" },
            " filters and lightweight frontend UI scripts.",
          ],
        ],
      },
      {
        heading: "Migrating the Multisite network to the staging server",
        paragraphs: [
          [
            "Moving a subdirectory WordPress Multisite setup off localhost requires updating both configuration files (",
            { type: "code", text: "DOMAIN_CURRENT_SITE" },
            ", ",
            { type: "code", text: "PATH_CURRENT_SITE" },
            ", and ",
            { type: "code", text: "RewriteBase /" },
            ") and the Multisite network tables so both ",
            { type: "code", text: "/" },
            " and ",
            { type: "code", text: "/fr/" },
            " resolve under the hosted domain.",
          ],
          "After taking a full database backup, I updated the network domain, site paths, and per-blog URLs across all five core Multisite tables, followed by a serialized search-and-replace for internal media and ACF links.",
        ],
        codeBlock: {
          label: "SQL — Multisite Staging Domain & Subdirectory URL Updates",
          code: `UPDATE wp_site
SET domain = 'prezdential-lang.honeycombindia.net', path = '/';

UPDATE wp_blogs
SET domain = 'prezdential-lang.honeycombindia.net', path = '/'
WHERE blog_id = 1;

UPDATE wp_blogs
SET domain = 'prezdential-lang.honeycombindia.net', path = '/fr/'
WHERE blog_id = 2;

UPDATE wp_sitemeta
SET meta_value = 'https://prezdential-lang.honeycombindia.net/'
WHERE meta_key = 'siteurl';

UPDATE wp_options
SET option_value = 'https://prezdential-lang.honeycombindia.net/'
WHERE option_name IN ('siteurl', 'home');

UPDATE wp_2_options
SET option_value = 'https://prezdential-lang.honeycombindia.net/fr/'
WHERE option_name IN ('siteurl', 'home');`,
        },
        bullets: [
          [
            "Verified the hosted ",
            {
              type: "link",
              text: "English site (/)",
              href: "https://prezdential-lang.honeycombindia.net/",
            },
            " and ",
            {
              type: "link",
              text: "French subdirectory (/fr/)",
              href: "https://prezdential-lang.honeycombindia.net/fr/",
            },
            " render independently with working assets and floating language switchers.",
          ],
          "Confirmed independent login access and isolated content editing across both /wp-admin/ and /fr/wp-admin/ dashboards.",
          "Preserved serialized ACF data and internal navigation paths across both language versions.",
        ],
      },
    ],
    example: {
      label: "In Practice",
      title: "Prezdential Bilingual Multisite Architecture",
      description:
        "Replacing WPML on the Prezdential website delivered two completely independent dashboards (/wp-admin/ for English and /fr/wp-admin/ for French) backed by separate database tables under one custom theme—deployed cleanly to staging with synchronized program spots, localized French routing, and SEO hreflang tags.",
      linkUrl: "https://prezdential-lang.honeycombindia.net/",
      linkLabel: "View Live Bilingual Site",
    },
  },
];

export function getCaseStudyPost(slug: string): CaseStudyPost | undefined {
  return CASE_STUDY_POSTS.find((post) => post.slug === slug);
}
