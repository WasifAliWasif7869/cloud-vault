import type { NotificationCategorySetting } from "../../hooks/use-notification-preferences";
import NotificationChannelSwitch from "./notification-channel-switch";

const CHANNEL_COLUMN = "flex w-14 shrink-0 justify-center";

export default function NotificationCategoryCard({
  category,
}: {
  category: NotificationCategorySetting;
}) {
  return (
    <section className="flex flex-col rounded-lg border border-border bg-muted/40">
      <header className="flex items-end gap-3 border-b border-border p-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground-strong">
            {category.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {category.description}
          </span>
        </div>
        <span className={`${CHANNEL_COLUMN} text-xs text-muted-foreground`}>
          Email
        </span>
        <span className={`${CHANNEL_COLUMN} text-xs text-muted-foreground`}>
          In-app
        </span>
      </header>

      <ul className="flex flex-col divide-y divide-border">
        {category.events.map((setting) => (
          <li key={setting.id} className="flex items-center gap-3 p-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm text-foreground">{setting.title}</span>
              <span className="text-xs text-muted-foreground">
                {setting.description}
              </span>
            </div>
            <div className={CHANNEL_COLUMN}>
              <NotificationChannelSwitch setting={setting} channel="email" />
            </div>
            <div className={CHANNEL_COLUMN}>
              <NotificationChannelSwitch setting={setting} channel="inApp" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
