import React, { useState } from "react";

function Notifications() {
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Your order #123 has been confirmed!", time: "2 hours ago", read: false },
    { id: 2, message: "New discount on Fresh Vegetables!", time: "1 day ago", read: true },
  ]);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-blue-600">🔔 Notifications</h2>

      {notifications.length === 0 ? (
        <p className="text-gray-500">No notifications yet.</p>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl shadow-md ${
                n.read ? "bg-gray-100" : "bg-blue-50"
              }`}
            >
              <p className="text-gray-800">{n.message}</p>
              <p className="text-xs text-gray-400">{n.time}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
