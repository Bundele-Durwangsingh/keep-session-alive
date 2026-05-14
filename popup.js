const toggleBtn = document.getElementById('toggleBtn')
const countdownEl = document.getElementById('countdown')
const minutesInput = document.getElementById('minutes')

let countdownInterval = null

async function loadState() {
  const data = await chrome.storage.local.get([
    'isRefreshing',
    'refreshMinutes',
    'nextRefreshTime'
  ])

  if (data.refreshMinutes) {
    minutesInput.value = data.refreshMinutes
  }

  updateUI(data.isRefreshing)

  if (data.isRefreshing) {
    startCountdown()
  }
}

function updateUI(isRefreshing) {
  if (isRefreshing) {
    toggleBtn.innerText = 'Stop Refresh'
    toggleBtn.classList.add('stop')
  } else {
    toggleBtn.innerText = 'Start Refresh'
    toggleBtn.classList.remove('stop')
    countdownEl.innerText = '--'
  }
}

toggleBtn.addEventListener('click', async () => {
  const data = await chrome.storage.local.get('isRefreshing')

  if (!data.isRefreshing) {
    const minutes = Number(minutesInput.value)

    if (!minutes || minutes <= 0) {
      alert('Enter valid minutes')
      return
    }

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    })

    const nextRefreshTime =
      Date.now() + minutes * 60 * 1000

    await chrome.storage.local.set({
      isRefreshing: true,
      refreshMinutes: minutes,
      refreshTabId: tab.id,
      nextRefreshTime
    })

    chrome.runtime.sendMessage({
      action: 'START_REFRESH'
    })

    updateUI(true)

    startCountdown()
  } else {
    chrome.runtime.sendMessage({
      action: 'STOP_REFRESH'
    })

    await chrome.storage.local.set({
      isRefreshing: false
    })

    clearInterval(countdownInterval)

    updateUI(false)
  }
})

function startCountdown() {
  clearInterval(countdownInterval)

  countdownInterval = setInterval(async () => {
    const data = await chrome.storage.local.get([
      'nextRefreshTime',
      'refreshMinutes',
      'isRefreshing'
    ])

    if (!data.isRefreshing) {
      clearInterval(countdownInterval)
      return
    }

    const diff = Math.floor(
      (data.nextRefreshTime - Date.now()) / 1000
    )

    if (diff <= 0) {
      countdownEl.innerHTML =
        '<span class="refreshing">⟳</span>'

      setTimeout(async () => {
        const newNextRefreshTime =
          Date.now() +
          data.refreshMinutes * 60 * 1000

        await chrome.storage.local.set({
          nextRefreshTime: newNextRefreshTime
        })
      }, 1000)
    } else {
      countdownEl.innerText = diff + 's'
    }
  }, 1000)
}

loadState()