chrome.runtime.onMessage.addListener(async (message) => {

  if (message.action === 'START_REFRESH') {

    const data = await chrome.storage.local.get([
      'refreshMinutes'
    ])

    chrome.alarms.clear('refreshAlarm')

    chrome.alarms.create('refreshAlarm', {
      periodInMinutes: data.refreshMinutes
    })

    console.log('Refresh started')
  }

  if (message.action === 'STOP_REFRESH') {

    chrome.alarms.clear('refreshAlarm')

    console.log('Refresh stopped')
  }
})

chrome.alarms.onAlarm.addListener(async (alarm) => {

  if (alarm.name === 'refreshAlarm') {

    const data = await chrome.storage.local.get([
      'refreshTabId',
      'refreshMinutes',
      'isRefreshing'
    ])

    if (data.isRefreshing && data.refreshTabId) {

      chrome.tabs.reload(data.refreshTabId)

      const nextRefreshTime =
        Date.now() +
        data.refreshMinutes * 60 * 1000

      await chrome.storage.local.set({
        nextRefreshTime
      })

      console.log('Tab refreshed')
    }
  }
})