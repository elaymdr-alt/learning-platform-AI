import { defineCourse, mc, sa } from '../authoring.js';

/** Web development: how the web works and how to build a page that works for everyone. */
export const webDevelopmentCourse = defineCourse({
  domain: 'web-development',
  title: 'Web development: HTML, CSS, JavaScript and the web',
  units: [
    {
      slug: 'how-the-web-works',
      title: 'How the web works',
      objective: 'Follow a request from the browser to a server and back.',
      exit: 'Explains the roles of URL, DNS, HTTP and the browser.',
      minutes: 25,
      label: 'How the web works',
      explanation:
        'When you open a web address, the browser first asks DNS to turn the domain name into an IP address. It then sends an HTTP request to the server at that address, for example a GET for a page. The server replies with a status code, headers and a body, usually HTML. The browser reads the HTML, requests the CSS, JavaScript and images it mentions, and renders the page. Status codes group by meaning: 2xx success, 3xx redirect, 4xx the client made an error, 5xx the server failed. HTTPS is HTTP wrapped in encryption so others cannot read or change the traffic.',
      example:
        'Typing example.com makes the browser ask DNS for an address, send GET / to that server, receive a 200 response with HTML, and then fetch the stylesheet and images the HTML links to.',
      hint: 'Name, request, response, render.',
      points: ['DNS turns names into addresses', 'HTTP request and response', 'status codes: 2xx, 3xx, 4xx, 5xx', 'HTTPS encrypts the traffic'],
      questions: [
        sa('Which system translates a domain name into an IP address? (one word)', 'DNS', 'DNS'),
        sa('Which protocol do browsers use to request pages? (one word)', 'HTTP', 'HTTP'),
        mc('What does a 404 status code mean?', 'the page was not found', ['the server crashed', 'the request succeeded', 'the page moved forever'], '4xx means a client side problem', 'understanding'),
        mc('What does a 5xx status code indicate?', 'the server failed', ['the user mistyped', 'a redirect', 'success'], '5xx errors come from the server', 'understanding'),
        mc('What does HTTPS add to HTTP?', 'encryption of the traffic', ['faster servers', 'free hosting', 'larger pages'], 'others cannot read or change it', 'application'),
      ],
    },
    {
      slug: 'html',
      title: 'HTML: structure and meaning',
      objective: 'Write semantic HTML that describes the content.',
      exit: 'Builds a page with headings, landmarks, links, images and a form.',
      minutes: 30,
      label: 'HTML',
      explanation:
        'HTML describes the structure and meaning of a page with elements written as tags. Headings h1 to h6 outline the page, p holds paragraphs, a makes links, img shows images and needs an alt text for people who cannot see it, and ul with li makes lists. Semantic elements such as header, nav, main, section and footer say what each region is, which helps search engines and screen readers. Use a button for actions and a link for navigation. Forms collect input with label elements tied to input fields, so clicking or hearing the label reaches the field. Use real elements before reaching for generic divs.',
      example:
        'A page has a header with a nav of links, a main with one h1 and several sections, and a footer. A signup form uses label for="email" together with an input of type email.',
      hint: 'Pick the element that says what the content is.',
      points: ['one h1, ordered headings', 'semantic landmarks: header, nav, main, footer', 'img needs alt text', 'label every form field'],
      questions: [
        sa('Which attribute gives an image a text description for screen readers? (one word)', 'alt', 'the alt attribute'),
        sa('Which element should wrap the main navigation links? (one word)', 'nav', 'the nav element'),
        mc('Which element should you use for an action such as submitting?', 'button', ['div', 'span', 'img'], 'buttons are built for actions', 'application'),
        mc('Why connect a label to an input?', 'so the field has an accessible name', ['to colour the field', 'to hide the field', 'to speed up the server'], 'clicking or hearing the label reaches the field', 'understanding'),
        mc('Why prefer semantic elements over generic divs?', 'they describe meaning to browsers and assistive tools', ['they are always shorter', 'they change colours', 'divs are not allowed'], 'meaning helps accessibility and search', 'understanding'),
      ],
    },
    {
      slug: 'css',
      title: 'CSS: style and layout',
      objective: 'Style a page and lay it out with the box model, flexbox and grid.',
      exit: 'Lays out a responsive page with spacing, colour and a flexible layout.',
      minutes: 35,
      label: 'CSS',
      explanation:
        'CSS controls how HTML looks. A rule has a selector, which chooses elements, and declarations, which set properties. Every element is a box made of content, padding, border and margin. Flexbox lays items out in one direction and handles alignment and spacing; grid lays out rows and columns together. When two rules conflict, specificity and order decide: an id beats a class and a class beats an element, and a later rule of equal weight wins. Use relative units such as rem and percentages so text and layout adapt, and media queries to change the layout on narrow screens. Prefer classes over ids for styling.',
      example:
        'A card list uses display grid with repeat(auto-fit, minmax(16rem, 1fr)) so it shows three columns on a desktop and one on a phone, with a gap for spacing.',
      hint: 'Think in boxes; use flexbox for rows, grid for pages.',
      points: ['selector plus declarations', 'box model: content, padding, border, margin', 'flexbox and grid for layout', 'relative units and media queries'],
      questions: [
        sa('Which part of the box model sits between the content and the border? (one word)', 'padding', 'padding'),
        sa('Which CSS layout system arranges items in rows and columns together? (one word)', 'grid', 'grid'),
        mc('Which unit adapts to the user font size?', 'rem', ['a fixed pixel count', 'a printed centimetre', 'a hex code'], 'relative units scale', 'application'),
        mc('When two rules conflict, which wins?', 'the more specific one', ['the shorter one', 'the first one always', 'a random one'], 'specificity then order decide', 'understanding'),
        mc('What is a media query used for?', 'changing styles by screen conditions', ['loading images', 'fetching data', 'sending email'], 'it enables responsive layouts', 'understanding'),
      ],
    },
    {
      slug: 'javascript-basics',
      title: 'JavaScript: making pages interactive',
      objective: 'Use JavaScript to read the page, respond to events and change it.',
      exit: 'Handles a click event and updates the page from a script.',
      minutes: 35,
      label: 'JavaScript',
      explanation:
        'JavaScript is the programming language of the browser. It reads and changes the page through the DOM, the tree of elements the browser builds from HTML. You select an element with document.querySelector, attach an event listener such as click, and change text, classes or attributes in the handler. Declare variables with const by default and let when a value must change. Functions, arrays and objects work as in other languages. Compare with three equals signs to avoid surprising type conversion. Keep scripts out of the HTML where possible and load them so they do not block the page.',
      example:
        'A button with id "save" gets a click listener that sets the text of a status element to "Saved". The script finds both with querySelector and updates status.textContent.',
      hint: 'Select, listen, update.',
      points: ['the DOM is the page as objects', 'querySelector and addEventListener', 'const by default, let if it changes', 'compare with three equals signs'],
      questions: [
        sa('What is the browser tree of page elements that scripts can change called? (one word)', 'DOM', 'the DOM'),
        sa('Which method attaches a handler to a click or other event? (one word)', 'addEventListener', 'addEventListener'),
        mc('Which keyword should you use by default for a variable that does not change?', 'const', ['var', 'int', 'global'], 'const prevents reassignment', 'application'),
        mc('Which operator compares value and type without conversion?', 'three equals signs', ['one equals sign', 'two arrows', 'a colon'], 'strict equality avoids surprises', 'understanding'),
        mc('Which call finds an element by a CSS selector?', 'document.querySelector', ['window.alertAll', 'page.getRoot', 'console.sleep'], 'it takes a selector string', 'application'),
      ],
    },
    {
      slug: 'async-apis',
      title: 'Asynchronous code and calling APIs',
      objective: 'Fetch data from a server without freezing the page.',
      exit: 'Uses fetch with async and await and handles failure.',
      minutes: 35,
      label: 'Async and APIs',
      explanation:
        'Network requests take time, so JavaScript does not wait; it continues and handles the result later. A promise represents a value that will arrive. The fetch function returns a promise for a response. With async functions you write await before a promise to pause that function until the result is ready, which reads like ordinary code. A response must be checked: fetch only rejects on network failure, so test response.ok for 4xx and 5xx statuses. Convert the body with response.json. Wrap the call in try and catch and show the user a useful message. Show a loading state while waiting.',
      example:
        'const response = await fetch("/api/courses"); if (!response.ok) throw new Error("failed"); const courses = await response.json(); Then render the list, and in the catch block show a retry message.',
      hint: 'Check response.ok; do not assume success.',
      points: ['a promise is a value that arrives later', 'await pauses inside an async function', 'fetch does not reject on 404 or 500', 'handle loading and error states'],
      questions: [
        sa('What is an object that represents a value that will arrive later called? (one word)', 'promise', 'a promise'),
        sa('Which function makes a network request in the browser? (one word)', 'fetch', 'fetch'),
        mc('Does fetch reject its promise on a 404 response?', 'no, you must check response.ok', ['yes always', 'only on 500', 'only for images'], 'fetch only rejects on network failure', 'understanding'),
        mc('What does await do?', 'waits for a promise inside an async function', ['deletes the promise', 'starts a new server', 'closes the page'], 'it makes async code read in order', 'understanding'),
        mc('Why show a loading state?', 'so the user knows something is happening', ['to slow the request', 'to hide errors', 'to avoid HTML'], 'feedback reduces confusion', 'application'),
      ],
    },
    {
      slug: 'accessibility-performance',
      title: 'Accessibility and performance',
      objective: 'Make pages usable by everyone and fast to load.',
      exit: 'Checks keyboard use, contrast and the main causes of slow pages.',
      minutes: 30,
      label: 'Accessibility and performance',
      explanation:
        'An accessible page works for people who use a keyboard, a screen reader, zoom or have low vision. Every interactive element must be reachable and usable with the keyboard, with a visible focus outline. Text needs enough contrast against its background, and information must never rely on colour alone. Images need alt text and form fields need labels. Performance matters too: the biggest costs are large images, too much JavaScript and blocking requests. Compress and size images, load scripts deferred, cache files and send less. Test with real tools such as a Lighthouse audit and your own keyboard.',
      example:
        'You tab through a signup page and notice the menu cannot be reached and the button has no focus outline. You fix the markup, add a focus style, and compress a 3 MB hero image to 200 KB.',
      hint: 'Try the page with only the keyboard.',
      points: ['everything works with a keyboard', 'sufficient contrast, not colour alone', 'alt text and labels', 'optimise images and scripts'],
      questions: [
        sa('Which input method should every control work with, besides the mouse? (one word)', 'keyboard', 'the keyboard'),
        sa('Which attribute provides text for an image for screen reader users? (one word)', 'alt', 'alt text'),
        mc('Which is a common cause of slow pages?', 'oversized images', ['short HTML', 'semantic tags', 'a label element'], 'large images dominate page weight', 'understanding'),
        mc('Why must information not rely on colour alone?', 'some users cannot tell the colours apart', ['colour is not allowed', 'it slows the page', 'browsers ignore colour'], 'add text or an icon too', 'understanding'),
        mc('How can you quickly test basic accessibility yourself?', 'try to use the page with only the keyboard', ['read the CSS file', 'zoom out', 'close the tab'], 'keyboard use reveals many problems', 'application'),
      ],
    },
    {
      slug: 'frameworks-deployment',
      title: 'Frameworks, tools and deployment',
      objective: 'Understand why frameworks exist and how a site reaches users.',
      exit: 'Explains build steps, version control and the path from code to a live site.',
      minutes: 25,
      label: 'Frameworks and deployment',
      explanation:
        'As pages grow, writing everything by hand becomes hard to manage. A framework such as React gives you reusable components that describe the page for a given state and update it when the state changes. Learn the basics of HTML, CSS and JavaScript first; frameworks build on them. Modern projects use a package manager to install libraries and a build tool to bundle and minify code for the browser. Keep the code in version control. To go live, build the site, upload it to a host, point your domain to it and serve it over HTTPS. Automate this with a pipeline that runs tests before every release.',
      example:
        'You push to the main branch. A pipeline installs packages, runs the tests, builds the site, and deploys the files to a host that serves them over HTTPS on your domain.',
      hint: 'Fundamentals first, framework second, automation third.',
      points: ['components describe the page for a state', 'package manager and build tool', 'build, host, domain, HTTPS', 'automate tests and deployment'],
      questions: [
        sa('What do frameworks like React call reusable pieces of interface? (one word)', 'components', 'components'),
        sa('Which tool installs libraries your project depends on? (two words)', 'package manager', 'a package manager'),
        mc('What should you learn before a framework?', 'HTML, CSS and JavaScript', ['only the framework', 'nothing', 'database internals'], 'frameworks build on the basics', 'understanding'),
        mc('What does a build step typically do?', 'bundles and minifies code for the browser', ['writes the content', 'buys a domain', 'deletes the tests'], 'it prepares files to ship', 'understanding'),
        mc('Why run tests in a deployment pipeline?', 'to stop broken code reaching users', ['to slow releases', 'to hide bugs', 'to rename files'], 'automation protects the live site', 'application'),
      ],
    },
  ],
});
