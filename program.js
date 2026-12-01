'use strict';

function appendProgramText(element, content) {
  if (typeof content === 'string') {
    element.append(content);
    return;
  }

  for (const run of content.runs) {
    let node = document.createTextNode(run.text);
    if (run.italic) {
      const emphasis = document.createElement('em');
      emphasis.append(node);
      node = emphasis;
    }
    if (run.bold) {
      const strong = document.createElement('strong');
      strong.append(node);
      node = strong;
    }
    element.append(node);
  }
}

async function loadProgram() {
  try {
    const programUrl = preview ? `program.json?preview=${Date.now()}` : 'program.json';
    const response = await fetch(programUrl);
    if (!response.ok) throw new Error(`Program request failed: ${response.status}`);
    const program = await response.json();
    for (const key of ['couple', 'occasion', 'thanks']) {
      if (typeof program[key] === 'string') document.getElementById(key).textContent = program[key];
    }
    document.getElementById('occasion').hidden = !program.occasion;
    document.title = `${program.couple || 'Our Wedding'} · The Program`;
    const welcome = document.getElementById('welcome');
    welcome.replaceChildren();
    for (const text of Array.isArray(program.welcome) ? program.welcome : [program.welcome]) {
      if (!text) continue;
      const paragraph = document.createElement('p');
      appendProgramText(paragraph, text);
      welcome.append(paragraph);
    }
    const events = Array.isArray(program.events) ? program.events : [];
    const draft = document.getElementById('draft-message');
    draft.textContent = program.draftMessage || '';
    draft.hidden = !program.draftMessage;
    const picker = document.getElementById('section-picker');
    const context = document.getElementById('program-context');
    const contextHeading = document.getElementById('context-heading');
    contextHeading.textContent = program.contextHeading || '';
    context.hidden = !program.contextHeading || !events.some(event => event.context);
    const navigation = document.querySelector('.program-nav');
    navigation.hidden = events.length === 0;
    const updateNavHeight = () => {
      document.documentElement.style.setProperty('--nav-height', `${navigation.getBoundingClientRect().height}px`);
    };
    updateNavHeight();
    new ResizeObserver(updateNavHeight).observe(navigation);
    for (const [index, event] of events.entries()) {
      const item = document.createElement('li');
      const section = document.createElement('details');
      section.id = `section-${index + 1}`;
      const top = document.createElement('summary');
      top.className = 'event-top';
      const inContext = event.context && !context.hidden;
      const title = document.createElement(inContext ? 'h4' : 'h3');
      title.textContent = event.title;
      top.append(title);
      if (event.time) {
        const time = document.createElement('span');
        time.className = 'event-time';
        time.textContent = event.time;
        top.append(time);
      }
      section.append(top);
      if (event.image) {
        const figure = document.createElement('figure');
        figure.className = 'event-image';
        const image = document.createElement('img');
        image.src = event.image.src;
        image.alt = event.image.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.width = event.image.width;
        image.height = event.image.height;
        figure.append(image);
        const caption = document.createElement('figcaption');
        if (event.image.caption) caption.append(`${event.image.caption} `);
        if (event.image.source && event.image.licenseUrl) {
          const source = document.createElement('a');
          source.href = event.image.source;
          source.textContent = `${event.image.creditLabel || 'Photo'}: ${event.image.author}`;
          if (event.image.title) source.title = event.image.title;
          caption.append(source, ' · ');
          const license = document.createElement('a');
          license.href = event.image.licenseUrl;
          license.textContent = event.image.license;
          caption.append(license);
        }
        figure.append(caption);
        section.append(figure);
      }
      const paragraphs = event.paragraphs || (event.detail ? [event.detail] : []);
      for (const block of paragraphs) {
        if (typeof block === 'string' || block.runs) {
          const detail = document.createElement('p');
          detail.className = 'event-detail';
          appendProgramText(detail, block);
          section.append(detail);
        } else if (block.heading) {
          const heading = document.createElement(inContext ? 'h5' : 'h4');
          heading.className = 'event-subheading';
          heading.textContent = block.heading;
          section.append(heading);
        } else if (block.items) {
          const list = document.createElement(block.ordered ? 'ol' : 'ul');
          list.className = 'event-detail event-list';
          for (const entry of block.items) {
            const listItem = document.createElement('li');
            if (typeof entry === 'string' || entry.runs) {
              appendProgramText(listItem, entry);
            } else {
              const label = document.createElement('strong');
              label.textContent = entry.label;
              listItem.append(label, `: ${entry.text}`);
            }
            list.append(listItem);
          }
          section.append(list);
        }
      }
      item.append(section);
      document.getElementById(inContext ? 'context-events' : 'events').append(item);
      const option = document.createElement('option');
      option.value = section.id;
      option.textContent = event.title;
      picker.append(option);
    }
    picker.addEventListener('change', () => {
      if (!picker.value) return;
      const section = document.getElementById(picker.value);
      section.open = true;
      section.scrollIntoView({ block: 'start' });
      section.querySelector('summary').focus({ preventScroll: true });
    });
    const toggle = document.getElementById('toggle-sections');
    const sections = [...document.querySelectorAll('.events details')];
    const updateToggle = () => {
      toggle.textContent = sections.every(section => section.open) ? 'Collapse all sections' : 'Expand all sections';
    };
    toggle.addEventListener('click', () => {
      const open = !sections.every(section => section.open);
      sections.forEach(section => { section.open = open; });
      updateToggle();
    });
    sections.forEach(section => section.addEventListener('toggle', updateToggle));
    const people = Array.isArray(program.people) ? program.people : [];
    for (const person of people) {
      const role = document.createElement('dt');
      role.textContent = person.role;
      const name = document.createElement('dd');
      name.textContent = person.name;
      document.getElementById('people').append(role, name);
    }
    document.getElementById('people-section').hidden = people.length === 0;
  } catch (error) {
    const message = document.getElementById('draft-message');
    message.hidden = false;
    message.textContent = 'The program could not be loaded. Please refresh the page in a moment.';
    console.error(error);
  }
}

const launchPage = document.getElementById('launch-page');
const programPage = document.getElementById('program-page');
const preview = new URLSearchParams(window.location.search).get('preview') === '1';
const launchTime = Date.parse(document.getElementById('launch-time').dateTime);
const countdownUnits = [
  [document.getElementById('launch-days'), 86400],
  [document.getElementById('launch-hours'), 3600],
  [document.getElementById('launch-minutes'), 60],
  [document.getElementById('launch-seconds'), 1],
];

function updateCountdown() {
  let remaining = Math.ceil((launchTime - Date.now()) / 1000);
  if (preview || remaining <= 0) {
    launchPage.hidden = true;
    programPage.hidden = false;
    loadProgram();
    return;
  }

  for (const [element, secondsPerUnit] of countdownUnits) {
    element.textContent = String(Math.floor(remaining / secondsPerUnit)).padStart(2, '0');
    remaining %= secondsPerUnit;
  }
  launchPage.hidden = false;
  window.setTimeout(updateCountdown, 1000);
}

updateCountdown();
