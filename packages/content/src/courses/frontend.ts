import { defineCourse, mc, sa } from '../authoring.js';

/** Frontend engineering: component-based interfaces, state, data and quality. */
export const frontendCourse = defineCourse({
  domain: 'frontend',
  title: 'Frontend engineering: components, state and quality',
  units: [
    {
      slug: 'components',
      title: 'Thinking in components',
      objective: 'Break an interface into small reusable components.',
      exit: 'Splits a screen into a component tree with clear inputs.',
      minutes: 25,
      label: 'Components',
      explanation:
        'Modern frontends build a screen from components: small pieces that take inputs and return a description of the interface. Inputs are called props. A component should do one job, such as a button, a card or a list row, and larger screens are made by nesting them. Data flows down from parent to child through props, and events flow up through callback functions. Describe what the interface should look like for the current data instead of changing the page step by step. Name components after what they are, keep them small, and extract a new one when markup repeats or a piece has its own logic.',
      example:
        'A course list screen is a CourseList component that maps over data and renders a CourseCard for each. CourseCard takes title and progress as props and calls onOpen when clicked.',
      hint: 'Props down, events up, one job per component.',
      points: ['a component takes props and returns UI', 'data flows down, events flow up', 'one job per component', 'extract when markup repeats'],
      questions: [
        sa('What are the inputs a component receives from its parent called? (one word)', 'props', 'props'),
        sa('In which direction does data flow between parent and child components? (one word)', 'down', 'down from parent to child'),
        mc('How does a child tell its parent that something happened?', 'by calling a callback passed as a prop', ['by editing the parent file', 'by reloading the page', 'by deleting the parent'], 'events flow up through functions', 'understanding'),
        mc('When should you extract a new component?', 'when markup repeats or has its own logic', ['never', 'only for the footer', 'when the file is empty'], 'small focused pieces are reusable', 'application'),
        mc('A component named Thing2Final is a problem because', 'its name says nothing about what it is', ['names are ignored', 'it must be short', 'uppercase is illegal'], 'name components by purpose', 'understanding'),
      ],
    },
    {
      slug: 'state',
      title: 'State and re-rendering',
      objective: 'Keep changing data in state and let the interface follow it.',
      exit: 'Chooses where state lives and avoids duplicated or derived state.',
      minutes: 30,
      label: 'State',
      explanation:
        'State is data that changes over time and affects what is shown, such as the text in an input or whether a menu is open. When state changes, the framework runs the component again and updates only what differs. Never modify state directly; call the setter so the framework notices. Keep state as small as possible: if a value can be computed from other state or props, compute it during rendering instead of storing it, otherwise two copies can disagree. Put state in the nearest component that needs it, and lift it to a shared parent only when siblings must agree. Global stores suit data many distant parts use, such as the signed-in user or the theme.',
      example:
        'A search box stores the query as state. The visible list is not stored; it is computed from the full list and the query on every render, so it can never fall out of sync.',
      hint: 'Store the minimum; derive the rest.',
      points: ['state changes trigger a re-render', 'use the setter, never mutate', 'derive instead of duplicating', 'lift state only as high as needed'],
      questions: [
        sa('What do we call data that changes over time and drives what the interface shows? (one word)', 'state', 'state'),
        sa('What should you do with a value that can be computed from other state? (one word)', 'derive', 'derive it during rendering'),
        mc('Why not change a state object directly?', 'the framework would not notice the change', ['it is slower to type', 'objects are read only in browsers', 'it deletes the page'], 'use the setter', 'understanding'),
        mc('Two sibling components must show the same value. Where should the state live?', 'in their common parent', ['in each sibling separately', 'in a comment', 'nowhere'], 'lift it up', 'application'),
        mc('What is a risk of storing the filtered list as separate state?', 'it can disagree with the source list', ['it uses less memory', 'it is always correct', 'it speeds up typing'], 'duplicated state drifts apart', 'understanding'),
      ],
    },
    {
      slug: 'data-fetching',
      title: 'Fetching and caching server data',
      objective: 'Load remote data with loading, error and empty states handled.',
      exit: 'Renders every state of a request: loading, error, empty and success.',
      minutes: 30,
      label: 'Server data',
      explanation:
        'Data from a server is different from local state: it can be loading, can fail, can be empty and can become out of date. Treat these as four states and design each one. Show a loading indicator without jumping the layout, show an error with a way to retry, show a helpful message when a list is empty, and show the data when it arrives. A data library such as TanStack Query handles caching, deduplicating requests, retries and refetching so you do not hand write that logic. After a change such as saving, invalidate the affected cached data so the screen refreshes. Keep server data separate from UI state like an open dialog.',
      example:
        'A courses page shows a spinner while loading, a banner with a Retry button if the request fails, a friendly "No courses yet" message when the list is empty, and the list otherwise.',
      hint: 'Loading, error, empty, success: design all four.',
      points: ['server data can be loading, failed, empty or ready', 'a data library caches and retries', 'invalidate after a change', 'keep server data apart from UI state'],
      questions: [
        sa('Which state should a page show while a request is still in progress? (one word)', 'loading', 'a loading state'),
        sa('What should you do to cached data after saving a change so the screen refreshes? (one word)', 'invalidate', 'invalidate the cache'),
        mc('A request fails. What should the interface offer?', 'a clear message and a way to retry', ['a blank page', 'nothing at all', 'the old data silently'], 'recoverable errors', 'application'),
        mc('What is an empty state?', 'what is shown when a list has no items', ['an error code', 'a deleted page', 'a slow query'], 'it should explain and guide', 'understanding'),
        mc('Why use a data fetching library?', 'it handles caching, retries and deduplication', ['it replaces HTML', 'it removes the server', 'it styles buttons'], 'less hand written logic', 'understanding'),
      ],
    },
    {
      slug: 'forms-validation',
      title: 'Forms and user input',
      objective: 'Build forms that are clear, validated and accessible.',
      exit: 'Builds a form with labels, inline errors and a disabled-while-submitting button.',
      minutes: 30,
      label: 'Forms',
      explanation:
        'Forms are where users give you data, so they must be clear and forgiving. Every field needs a visible label tied to the input. Validate on the client to help the user quickly, for example a missing required value, but always validate again on the server because the client can be bypassed. Show errors next to the field in plain words and keep what the user typed. Disable the submit button, or show progress, while the request runs so it cannot be sent twice. Use the right input types such as email and number, set autocomplete where it fits, and make the whole form usable with the keyboard. Confirm success clearly.',
      example:
        'A signup form shows "Enter a valid email" under the email field, keeps the typed text, and turns the button into "Saving..." while the request is pending.',
      hint: 'Label it, validate twice, never lose typed text.',
      points: ['visible labels tied to inputs', 'client checks help, server checks protect', 'errors beside the field in plain words', 'prevent double submit'],
      questions: [
        sa('Which element ties visible text to an input so it has an accessible name? (one word)', 'label', 'a label'),
        sa('Where must input be validated again even if the client already checked it? (one word)', 'server', 'on the server'),
        mc('Why disable the submit button while a request is pending?', 'to prevent sending the form twice', ['to hide the form', 'to change colours', 'to log the user out'], 'avoids duplicates', 'application'),
        mc('Where should a field error appear?', 'next to the field in plain words', ['only in the console', 'on a different page', 'as a code number'], 'near the problem', 'understanding'),
        mc('A user mistypes one field. What should happen to the other fields?', 'they keep what the user typed', ['they are cleared', 'they turn red', 'the page reloads'], 'never lose typed text', 'application'),
      ],
    },
    {
      slug: 'responsive-design',
      title: 'Responsive and accessible interfaces',
      objective: 'Make interfaces work on any screen and for every user.',
      exit: 'Designs mobile first and checks contrast, focus and semantics.',
      minutes: 30,
      label: 'Responsive and accessible',
      explanation:
        'People use phones, tablets, large monitors, keyboards, screen readers and zoom. Design mobile first: start with a single column that works on a narrow screen, then add layout for wider ones with media queries or container rules. Use flexible units and let content wrap rather than fixing widths. Touch targets should be large enough to tap, around 44 pixels. Use semantic elements, visible focus outlines, enough text contrast and never rely on colour alone. Respect the user preference for reduced motion. Test by resizing the window, tabbing through with the keyboard and running an automated audit, then confirm with a manual check.',
      example:
        'A dashboard shows one column of cards on a phone and three columns on a desktop. Every button has a visible focus ring and a name, and animations are removed for users who prefer reduced motion.',
      hint: 'Mobile first, keyboard friendly, honour user settings.',
      points: ['mobile first, then widen', 'flexible units and wrapping', 'large touch targets, visible focus', 'respect reduced motion'],
      questions: [
        sa('Which approach starts the design from the smallest screen? (two words)', 'mobile first', 'mobile first'),
        sa('Which user preference should disable decorative animation? (two words)', 'reduced motion', 'reduced motion'),
        mc('Why avoid fixed pixel widths for containers?', 'they break on screens of other sizes', ['they are illegal', 'they use more memory', 'browsers ignore them'], 'flexible layouts adapt', 'understanding'),
        mc('What size should touch targets be roughly?', 'about 44 pixels', ['about 4 pixels', 'one pixel', 'exactly the text height'], 'small targets are hard to tap', 'understanding'),
        mc('Which check reveals many accessibility problems quickly?', 'using the page with only the keyboard', ['reading the logs', 'running a database query', 'changing the font'], 'tab through every control', 'application'),
      ],
    },
    {
      slug: 'performance',
      title: 'Frontend performance',
      objective: 'Find and fix the biggest causes of slow pages.',
      exit: 'Uses code splitting, image optimisation and measurement to speed a page up.',
      minutes: 30,
      label: 'Performance',
      explanation:
        'Users judge speed by how soon they see content and how soon they can interact. The biggest costs are usually large JavaScript bundles, oversized images and requests that block rendering. Split code by route so a page loads only what it needs, load heavy parts lazily, compress and correctly size images, and serve files with caching headers. Avoid doing expensive work on every render. Measure before and after with the browser performance tools and metrics such as largest contentful paint, interaction delay and layout shift. Optimise what the measurements show, not what you guess; a change that does not move a metric is not worth its complexity.',
      example:
        'A bundle of 800 kB loads on every page. Splitting by route and lazy loading the chart library cuts the first load to 250 kB, and largest contentful paint improves from 3.2 to 1.9 seconds.',
      hint: 'Measure, then split, compress and defer.',
      points: ['bundles, images and blocking requests are the usual causes', 'split code by route and load lazily', 'compress and size images', 'measure real metrics before and after'],
      questions: [
        sa('What technique loads only the code a page needs, by route? (two words)', 'code splitting', 'code splitting'),
        sa('Which kind of asset is often the largest part of page weight? (one word)', 'images', 'images'),
        mc('Why measure before optimising?', 'to fix what is actually slow', ['to slow the site down', 'to add more code', 'it is not needed'], 'guessing wastes effort', 'understanding'),
        mc('What does lazy loading do?', 'loads something only when it is needed', ['loads everything twice', 'removes the feature', 'delays errors'], 'defer heavy parts', 'understanding'),
        mc('A change does not improve any metric. What should you do?', 'drop it, it is not worth the complexity', ['ship it anyway', 'add more of it', 'hide the metric'], 'evidence decides', 'application'),
      ],
    },
    {
      slug: 'testing-quality',
      title: 'Testing and maintaining the frontend',
      objective: 'Test behaviour the way a user experiences it and keep code maintainable.',
      exit: 'Writes a component test that finds elements by role and checks visible behaviour.',
      minutes: 30,
      label: 'Testing and quality',
      explanation:
        'Test what the user sees and does, not the internal details. A good component test renders the component, finds elements by their role or label the way assistive technology does, performs an action such as a click or typing, and asserts on visible text. This keeps tests valid when you refactor the internals. Mock the network at the boundary instead of mocking your own components. Add end to end tests for a few critical journeys such as signing in or checking out. Use a type system such as TypeScript and a linter to catch mistakes before they run, and keep a design system of shared components so styles and behaviour stay consistent.',
      example:
        'A test renders the form, types a bad email, clicks Submit and expects to find the text "Enter a valid email". It finds the button by its role and name, so renaming a CSS class does not break it.',
      hint: 'Query like a user; assert what they would see.',
      points: ['test behaviour, not implementation', 'find elements by role or label', 'mock at the network boundary', 'types and lint catch mistakes early'],
      questions: [
        sa('Which kind of query finds an element the way assistive technology does? (one word)', 'role', 'by role'),
        sa('What language feature checks types before the code runs, as TypeScript does? (two words)', 'static typing', 'static type checking'),
        mc('What should a component test assert on?', 'what the user can see', ['private variable names', 'CSS class names only', 'file size'], 'visible behaviour survives refactors', 'application'),
        mc('Where should you mock in tests?', 'at the network boundary', ['inside every component', 'the keyboard', 'the browser itself'], 'keeps the component real', 'understanding'),
        mc('Why keep a shared design system of components?', 'styles and behaviour stay consistent', ['it prevents all bugs', 'it removes testing', 'it hides the server'], 'reuse reduces drift', 'understanding'),
      ],
    },
  ],
});
