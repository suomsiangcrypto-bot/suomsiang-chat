document.getElementById('openApp').addEventListener('click', () => {
  chrome.storage.local.get(['isLoggedIn'], (result) => {
    const target = result.isLoggedIn ? 'pages/app.html' : 'pages/auth.html';
    chrome.tabs.create({ url: chrome.runtime.getURL(target) });
    window.close();
  });
});

document.getElementById('openFull').addEventListener('click', () => {
  chrome.storage.local.get(['isLoggedIn'], (result) => {
    const target = result.isLoggedIn ? 'pages/app.html' : 'pages/auth.html';
    chrome.windows.create({
      url: chrome.runtime.getURL(target),
      type: 'popup',
      width: 420,
      height: 700
    });
    window.close();
  });
});

chrome.storage.local.get(['isLoggedIn', 'userEmail'], (result) => {
  const dot = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  if (result.isLoggedIn && result.userEmail) {
    dot.style.background = '#4CAF50';
    text.textContent = `เข้าสู่ระบบแล้ว: ${result.userEmail}`;
  } else {
    dot.style.background = '#888';
    text.textContent = 'ยังไม่ได้เข้าสู่ระบบ';
  }
});
