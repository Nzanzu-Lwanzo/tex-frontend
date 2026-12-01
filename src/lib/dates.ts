export function formatMessageDate(date: Date | string | number): string {
  const messageDate = new Date(date);
  const now = new Date();

  if (Number.isNaN(messageDate.getTime())) return "";

  const isToday = messageDate.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const isYesterday = messageDate.toDateString() === yesterday.toDateString();

  const time = messageDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isToday) return time;

  if (isYesterday) return `Yesterday, ${time}`;

  const isCurrentYear = messageDate.getFullYear() === now.getFullYear();

  if (isCurrentYear) {
    return `${messageDate.toLocaleDateString([], {
      month: "short",
      day: "numeric",
    })}, ${time}`;
  }

  return `${messageDate.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  })}, ${time}`;
}

export function formatChatListDate(date: Date | string | number): string {
  const messageDate = new Date(date);
  const now = new Date();

  if (Number.isNaN(messageDate.getTime())) return "";

  if (messageDate.toDateString() === now.toDateString()) {
    return messageDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (messageDate.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  const daysDiff = Math.floor(
    (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysDiff < 7 && messageDate.getDay() !== now.getDay()) {
    return messageDate.toLocaleDateString([], { weekday: "short" });
  }

  if (messageDate.getFullYear() === now.getFullYear()) {
    return messageDate.toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });
  }

  return messageDate.toLocaleDateString([], {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
  });
}
