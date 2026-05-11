import React from "react";
import NotificationsPanel from "../components/NotificationsPanel";

const NotificationsPage: React.FC = () => (
  <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
    <NotificationsPanel fullPage onClose={() => undefined} />
  </section>
);

export default NotificationsPage;
