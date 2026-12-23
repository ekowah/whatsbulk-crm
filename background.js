const PREFIX = "whatsbulk-schedule-";
async function rescheduleAll(){
  const data = await chrome.storage.local.get("whatsbulkSchedules");
  const jobs = Array.isArray(data.whatsbulkSchedules) ? data.whatsbulkSchedules : [];
  await chrome.alarms.clearAll();
  for (const job of jobs) {
    if (job.status === "scheduled" && job.scheduledAt > Date.now()) {
      await chrome.alarms.create(PREFIX + job.id, { when: job.scheduledAt });
    }
  }
}
chrome.runtime.onInstalled.addListener(() => { rescheduleAll().catch(console.error); });
chrome.runtime.onStartup.addListener(() => { rescheduleAll().catch(console.error); });
chrome.alarms.onAlarm.addListener(async alarm => {
  if (!alarm.name.startsWith(PREFIX)) return;
  const id = alarm.name.slice(PREFIX.length);
  const data = await chrome.storage.local.get("whatsbulkSchedules");
  const jobs = Array.isArray(data.whatsbulkSchedules) ? data.whatsbulkSchedules : [];
  const job = jobs.find(item => item.id === id && item.status === "scheduled");
  if (!job) return;
  job.status = "notified";
  job.notifiedAt = Date.now();
  await chrome.storage.local.set({ whatsbulkSchedules: jobs });
  await chrome.notifications.create("whatsbulk-notice-" + id, {
    type: "basic",
    iconUrl: "icon128.png",
    title: "Jadwal WhatsApp: " + job.name,
    message: "Waktunya meninjau draf pesan: " + String(job.body || "").slice(0, 120),
    priority: 1
  });
});
chrome.notifications.onClicked.addListener(async notificationId => {
  if (!notificationId.startsWith("whatsbulk-notice-")) return;
  const id = notificationId.slice("whatsbulk-notice-".length);
  const data = await chrome.storage.local.get("whatsbulkSchedules");
  const jobs = Array.isArray(data.whatsbulkSchedules) ? data.whatsbulkSchedules : [];
  const job = jobs.find(item => item.id === id);
  if (!job) return;
  const phone = String(job.phone || "").replace(/[^0-9]/g, "");
  if (phone.length < 8 || phone.length > 15) return;
  const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(job.body || "");
  await chrome.tabs.create({ url });
  await chrome.notifications.clear(notificationId);
});
