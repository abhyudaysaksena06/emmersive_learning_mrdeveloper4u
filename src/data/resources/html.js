import { mdn, mdnLearn } from './sites.js'

export default {
  cheats: [
    {
      title: 'Every page needs',
      rows: [
        ['<!DOCTYPE html>', 'First line. Tells the browser to use modern rules.'],
        ['<html lang="en">', 'The language of the page, for screen readers and translation'],
        ['<meta charset="utf-8">', 'Makes accents, symbols and emoji show correctly'],
        ['<meta name="viewport" content="width=device-width, initial-scale=1">', 'Makes the page fit a phone screen'],
        ['<title>Menu | Rosa’s Café</title>', 'The text in the browser tab and in search results'],
      ],
    },
    {
      title: 'Page layout',
      rows: [
        ['<header>', 'The top of the page: logo and menu'],
        ['<nav>', 'A set of links for getting around'],
        ['<main>', 'The main content. Use one per page.'],
        ['<section>', 'A part of the page with its own heading'],
        ['<article>', 'Something that makes sense on its own, like a post or a product'],
        ['<footer>', 'The bottom: contact details and small print'],
      ],
    },
    {
      title: 'Text, links and images',
      rows: [
        ['<h1> to <h6>', 'Headings in order. Pick the level by importance, not by size.'],
        ['<strong> and <em>', 'Important text, and stressed text'],
        ['<ul>, <ol> and <li>', 'A bulleted list, a numbered list and one item'],
        ['<a href="about.html">About</a>', 'A link. Say where it goes, not "click here".'],
        ['<img src="cat.jpg" alt="A cat asleep on a sofa">', 'A picture. alt describes it for people who cannot see it.'],
        ['<img src="line.png" alt="">', 'An empty alt tells screen readers to skip decoration'],
      ],
    },
    {
      title: 'Forms',
      rows: [
        ['<form action="/signup" method="post">', 'Where the answers are sent, and how'],
        ['<label for="email">', 'The name of a field. It must match the id of the input.'],
        ['<input id="email" name="email" type="email" required>', 'name is what gets sent. type picks the right phone keyboard.'],
        ['<textarea> and <select>', 'Long text, and a choice from a list'],
        ['<fieldset> and <legend>', 'A group of fields, such as radio buttons, with a title'],
        ['<button type="submit">', 'Sends the form. Use type="button" for a button that should not.'],
      ],
    },
    {
      title: 'Tables and media',
      rows: [
        ['<table>, <tr>, <th> and <td>', 'A table, a row, a heading cell and a normal cell'],
        ['<th scope="col">', 'Says that this heading is for its column'],
        ['<caption>', 'The title of a table'],
        ['<video controls> and <audio controls>', 'Players with play and volume buttons'],
        ['<figure> and <figcaption>', 'A picture with a visible caption'],
      ],
    },
    {
      title: 'Built-in interactive parts',
      rows: [
        ['<details> and <summary>', 'Text that opens and closes, with no JavaScript'],
        ['<dialog>', 'A pop-up window. Open it with showModal() in JavaScript.'],
        ['<button popovertarget="menu">', 'Opens the element with id="menu" and the popover attribute'],
      ],
    },
  ],
  fixes: [
    {
      see: 'My picture does not show, only its alt text.',
      why: 'The browser cannot find the file. The path is wrong, or a capital letter differs.',
      fix: 'Check the path from the HTML file to the picture. `Cat.JPG` and `cat.jpg` are different files on most web servers.',
    },
    {
      see: 'The page is tiny on my phone.',
      why: 'Without a viewport tag, a phone pretends to be a wide desktop screen.',
      fix: 'Add `<meta name="viewport" content="width=device-width, initial-scale=1">` inside the `<head>`.',
    },
    {
      see: 'Strange symbols such as â€™ show in place of an apostrophe.',
      why: 'The browser is reading the file with the wrong character set.',
      fix: 'Add `<meta charset="utf-8">` as the first thing in the `<head>`, and save the file as UTF-8.',
    },
    {
      see: 'The form sends, but some answers are missing.',
      why: 'The browser only sends fields that have a `name`.',
      fix: 'Give every field a `name`. An `id` is for the label, not for sending.',
    },
    {
      see: 'Clicking my button reloads the page.',
      why: 'A `<button>` inside a form submits it unless you say otherwise.',
      fix: 'Write `<button type="button">` for a button that should not send the form.',
    },
    {
      see: 'Everything after one point is bold, or is part of a link.',
      why: 'A tag was opened and never closed.',
      fix: 'Look just before the point where it starts. Run `npx html-validate index.html` to find the line.',
    },
    {
      see: 'Clicking the label does not select the field.',
      why: 'The label is not connected to the field, so screen readers do not read it out either.',
      fix: 'Make `for` on the label exactly the same as `id` on the input.',
    },
    {
      see: 'I changed the file, but the page looks the same.',
      why: 'The file is not saved, you have a different copy open, or the browser kept the old one.',
      fix: 'Save, check the path in the address bar, then reload with Ctrl+Shift+R, or Cmd+Shift+R on a Mac.',
    },
  ],
  links: [
    { kind: 'Look it up', title: 'MDN: all HTML elements', url: mdn('Web/HTML/Reference/Elements'), note: 'Every tag, what it is for and an example you can edit.' },
    { kind: 'Look it up', title: 'MDN: HTML cheat sheet', url: mdn('Web/HTML/Guides/Cheatsheet'), note: 'Common tags on one page, each with a live example.' },
    { kind: 'Look it up', title: 'Can I use', url: 'https://caniuse.com/', note: 'Check that a feature works in the browsers your visitors have.' },
    { kind: 'Practise', title: 'MDN: test your HTML skills', url: mdnLearn('Core/Structuring_content/Test_your_skills'), note: 'Short tasks for each topic, with answers.' },
    { kind: 'Practise', title: 'MDN Playground', url: 'https://developer.mozilla.org/en-US/play', note: 'Write HTML, CSS and JavaScript and share the result with a link.' },
    { kind: 'Tools', title: 'HTML-validate', url: 'https://html-validate.org/', note: 'Finds unclosed tags and other slips. Needs Node: run npx html-validate index.html.' },
    { kind: 'Tools', title: 'W3C: easy accessibility checks', url: 'https://www.w3.org/WAI/test-evaluate/preliminary/', note: 'Ten-minute checks that need no special knowledge.' },
    { kind: 'Tools', title: 'GitHub Pages', url: 'https://pages.github.com/', note: 'Put your page online for free from a GitHub repository.' },
    { kind: 'Go further', title: 'web.dev: Learn HTML', url: 'https://web.dev/learn/html', note: 'A free course from the Chrome team that goes deeper than this track.' },
    { kind: 'Go further', title: 'web.dev: Learn Accessibility', url: 'https://web.dev/learn/accessibility', note: 'A free course on building pages that everyone can use.' },
  ],
  projects: [
    {
      title: 'A recipe you love', level: 'Starter',
      brief: 'One page for a real recipe, easy to follow while you cook.',
      must: ['One h1, and headings in order below it', 'Ingredients in a bulleted list and steps in a numbered one', 'A photo with alt text that describes the dish', 'A table of nutrition or times, with heading cells', 'It passes npx html-validate with no errors'],
      stretch: 'Hide extra tips in a details element.',
    },
    {
      title: 'An event sign-up', level: 'Next step',
      brief: 'A page for an event with a form that people could really use to register.',
      must: ['Every field has a label and a name', 'The right input type for email, phone and date', 'Radio buttons grouped with fieldset and legend', 'Required fields are marked in words, not only by colour', 'You can fill in and send the form without a mouse'],
      stretch: 'Give the page a preview title, description and image for when it is shared.',
    },
    {
      title: 'A site for a real local group', level: 'Portfolio',
      brief: 'A site of three or more pages for a club, shop or cause near you. Talk to them about what visitors need.',
      must: ['The same menu on every page, showing which page you are on', 'header, nav, main and footer on every page', 'A skip link to the main content', 'A contact page with opening hours in a table', 'Published online, with the link in your README'],
      stretch: 'Ask someone to use it with a screen reader, and fix what they struggle with.',
    },
  ],
  lessons: {
    'first-page': [['MDN: basic HTML syntax', mdnLearn('Core/Structuring_content/Basic_HTML_syntax')]],
    'text-links-images': [['MDN: creating links', mdnLearn('Core/Structuring_content/Creating_links')], ['MDN: images in HTML', mdnLearn('Core/Structuring_content/HTML_images')]],
    'attributes-divs': [['MDN: attributes that work on every tag', mdn('Web/HTML/Reference/Global_attributes')]],
    'semantic-html': [['MDN: structuring documents', mdnLearn('Core/Structuring_content/Structuring_documents')]],
    forms: [['MDN: your first form', mdnLearn('Extensions/Forms/Your_first_form')], ['MDN: form validation', mdnLearn('Extensions/Forms/Form_validation')], ['web.dev: Learn Forms', 'https://web.dev/learn/forms']],
    'tables-media': [['MDN: table basics', mdnLearn('Core/Structuring_content/HTML_table_basics')], ['MDN: video and audio', mdnLearn('Core/Structuring_content/HTML_video_and_audio')]],
    accessibility: [['MDN: HTML and accessibility', mdnLearn('Core/Accessibility/HTML')], ['W3C: easy accessibility checks', 'https://www.w3.org/WAI/test-evaluate/preliminary/']],
    'head-meta': [['MDN: what goes in the head', mdnLearn('Core/Structuring_content/Webpage_metadata')]],
  },
}
