'use strict';

const releaseTime = new Date(document.getElementById('launch-time').dateTime).getTime();
const countdown = document.getElementById('launch-countdown');
const statusMessage = document.getElementById('launch-status');
const units = [
  [document.getElementById('days'), 86400],
  [document.getElementById('hours'), 3600],
  [document.getElementById('minutes'), 60],
  [document.getElementById('seconds'), 1],
];

async function waitForProgram() {
  const releaseVersion = Date.now();
  try {
    const response = await fetch(`program.json?release=${releaseVersion}`, {
      method: 'HEAD',
      cache: 'no-store',
    });
    if (response.ok) {
      const page = new URL(window.location.href);
      page.searchParams.set('release', releaseVersion);
      window.location.replace(page);
      return;
    }
  } catch {
    // The connection may recover before the next check.
  }
  window.setTimeout(waitForProgram, 15000);
}

function updateCountdown() {
  let remaining = Math.ceil((releaseTime - Date.now()) / 1000);
  if (remaining <= 0) {
    window.clearInterval(timer);
    countdown.hidden = true;
    statusMessage.hidden = false;
    waitForProgram();
    return;
  }
  for (const [element, secondsPerUnit] of units) {
    element.textContent = String(Math.floor(remaining / secondsPerUnit)).padStart(2, '0');
    remaining %= secondsPerUnit;
  }
  countdown.hidden = false;
}

const timer = window.setInterval(updateCountdown, 1000);
updateCountdown();
