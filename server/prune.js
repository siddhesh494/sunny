const KEEP_DONE_DAYS = 30;

function todayISO() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function daysBetween(fromISO, toISO) {
  const from = parseISODate(fromISO).getTime();
  const to = parseISODate(toISO).getTime();
  return Math.round((to - from) / 86_400_000);
}

function pruneOldDoneItems(data, today = todayISO()) {
  const completions = (data.completions || []).filter(
    (item) => daysBetween(item.date, today) <= KEEP_DONE_DAYS,
  );

  const tasks = (data.tasks || []).filter((task) => {
    if (task.recurrence?.type !== 'none') {
      return true;
    }

    const completion = (data.completions || []).find(
      (item) => item.taskId === task.id && item.date === task.date,
    );

    if (!completion) {
      return true;
    }

    return daysBetween(completion.date, today) <= KEEP_DONE_DAYS;
  });

  const remainingIds = new Set(tasks.map((task) => task.id));
  return {
    tasks,
    completions: completions.filter((item) => remainingIds.has(item.taskId)),
  };
}

module.exports = { KEEP_DONE_DAYS, pruneOldDoneItems };
