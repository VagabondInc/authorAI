#Important Documents For OpenAI ChatKit
ChatKit
=======

Build and customize an embeddable chat with ChatKit.

ChatKit is the best way to build agentic chat experiences. Whether you’re building an internal knowledge base assistant, HR onboarding helper, research companion, shopping or scheduling assistant, troubleshooting bot, financial planning advisor, or support agent, ChatKit provides a customizable chat embed to handle all user experience details.

Use ChatKit's embeddable UI widgets, customizable prompts, tool‑invocation support, file attachments, and chain‑of‑thought visualizations to build agents without reinventing the chat UI.

## Overview

There are two ways to implement ChatKit:

- **Recommended integration**. Embed ChatKit in your frontend, customize its look and feel, let OpenAI host and scale the backend from [Agent Builder](/docs/guides/agent-builder). Requires a development server.
- **Advanced integration**. Run ChatKit on your own infrastructure. Use the ChatKit Python SDK and connect to any agentic backend. Use widgets to build the frontend.

## Get started with ChatKit

[

![Embed ChatKit in your frontend](https://cdn.openai.com/API/docs/images/misc-3.png)

Embed ChatKit in your frontend

Embed a chat widget, customize its look and feel, and let OpenAI host and scale the backend

](#add-chatkit-to-your-frontend)[

![Advanced integration](https://cdn.openai.com/API/docs/images/misc-4.png)

Advanced integration

Use any backend and the ChatKit SDKs to build your own custom ChatKit user experience

](/docs/guides/custom-chatkit)

## Embed ChatKit in your frontend

At a high level, setting up ChatKit is a three-step process. Create an agent workflow, hosted on OpenAI servers. Then set up ChatKit and add features to build your chat experience.

![OpenAI-hosted ChatKit](https://cdn.openai.com/API/docs/images/openai-hosted.png)

### 1\. Create an agent workflow

Create an agent workflow with [Agent Builder](/docs/guides/agent-builder). Agent Builder is a visual canvas for designing multi-step agent workflows. You'll get a workflow ID.

The chat embedded in your frontend will point to the workflow you created as the backend.

### 2\. Set up ChatKit in your product

To set up ChatKit, you'll create a ChatKit session and create a backend endpoint, pass in your workflow ID, exchange the client secret, add a script to embed ChatKit on your site.

1.  On your server, generate a client token.

    This snippet spins up a FastAPI service whose sole job is to create a new ChatKit session via the [OpenAI Python SDK](https://github.com/openai/chatkit-python) and hand back the session's client secret:

    server.py

    ```python
    from fastapi import FastAPI
    from pydantic import BaseModel
    from openai import OpenAI
    import os

    app = FastAPI()
    openai = OpenAI(api_key=os.environ["OPENAI_API_KEY"])

    @app.post("/api/chatkit/session")
    def create_chatkit_session():
        session = openai.chatkit.sessions.create({
          # ...
        })
        return { client_secret: session.client_secret }
    ```

2.  In your server-side code, pass in your workflow ID and secret key to the session endpoint.

    The client secret is the credential that your ChatKit frontend uses to open or refresh the chat session. You don’t store it; you immediately hand it off to the ChatKit client library.

    See the [chatkit-js repo](https://github.com/openai/chatkit-js) on GitHub.

    chatkit.ts

    ```typescript
    export default async function getChatKitSessionToken(
      deviceId: string
    ): Promise<string> {
      const response = await fetch(
        "https://api.openai.com/v1/chatkit/sessions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "OpenAI-Beta": "chatkit_beta=v1",
            Authorization: "Bearer " + process.env.VITE_OPENAI_API_SECRET_KEY,
          },
          body: JSON.stringify({
            workflow: {
              id: "wf_68df4b13b3588190a09d19288d4610ec0df388c3983f58d1",
            },
            user: deviceId,
          }),
        }
      );

      const { client_secret } = await response.json();

      return client_secret;
    }
    ```

3.  In your project directory, install the ChatKit React bindings:

    ```bash
    npm install @openai/chatkit-react
    ```

4.  Add the ChatKit JS script to your page. Drop this snippet into your page’s `<head>` or wherever you load scripts, and the browser will fetch and run ChatKit for you.

    index.html

    ```html
    <script
      src="https://cdn.platform.openai.com/deployments/chatkit/chatkit.js"
      async
    ></script>
    ```

5.  Render ChatKit in your UI. This code fetches the client secret from your server and mounts a live chat widget, connected to your workflow as the backend.

    Your frontend code

    ```react
    import { ChatKit, useChatKit } from '@openai/chatkit-react';

       export function MyChat() {
         const { control } = useChatKit({
           api: {
             async getClientSecret(existing) {
               if (existing) {
                 // implement session refresh
               }

               const res = await fetch('/api/chatkit/session', {
                 method: 'POST',
                 headers: {
                   'Content-Type': 'application/json',
                 },
               });
               const { client_secret } = await res.json();
               return client_secret;
             },
           },
         });

         return <ChatKit control={control} className="h-[600px] w-[320px]" />;
       }
    ```

    ```javascript
    const chatkit = document.getElementById('my-chat');

      chatkit.setOptions({
        api: {
          getClientSecret(currentClientSecret) {
            if (!currentClientSecret) {
              const res = await fetch('/api/chatkit/start', { method: 'POST' })
              const {client_secret} = await res.json();
              return client_secret
            }
            const res = await fetch('/api/chatkit/refresh', {
              method: 'POST',
              body: JSON.stringify({ currentClientSecret })
              headers: {
                'Content-Type': 'application/json',
              },
            });
            const {client_secret} = await res.json();
            return client_secret
          }
        },
      });
    ```

### 3\. Build and iterate

See the [custom theming](/docs/guides/chatkit-themes), [widgets](/docs/guides/chatkit-widgets), and [actions](/docs/guides/chatkit-actions) docs to learn more about how ChatKit works. Or explore the following resources to test your chat, iterate on prompts, and add widgets and tools.

#### Build your implementation

[

ChatKit docs on GitHub

Learn to handle authentication, add theming and customization, and more.

](https://openai.github.io/chatkit-python)[

ChatKit Python SDK

Add server-side storage, access control, tools, and other backend functionality.

](https://github.com/openai/chatkit-python)[

ChatKit JS SDK

Check out the ChatKit JS repo.

](https://github.com/openai/chatkit-js)

#### Explore ChatKit UI

[

chatkit.world

Play with an interactive demo of ChatKit.

](https://chatkit.world)[

Widget builder

Browse available widgets.

](https://widgets.chatkit.studio)[

ChatKit playground

Play with an interactive demo to learn by doing.

](https://chatkit.studio/playground)

#### See working examples

[

Samples on GitHub

See working examples of ChatKit and get inspired.

](https://github.com/openai/openai-chatkit-advanced-samples)[

Starter app repo

Clone a repo to start with a fully working template.

](https://github.com/openai/openai-chatkit-starter-app)

## Next steps

When you're happy with your ChatKit implementation, learn how to optimize it with [evals](/docs/guides/agent-evals). To run ChatKit on your own infrastructure, see the [advanced integration docs](/docs/guides/custom-chatkit).

# Theming and customization in ChatKit

Configure colors, typography, density, and component variants.

After following the [ChatKit quickstart](/docs/guides/chatkit), learn how to change themes and add customization to your chat embed. Match your app’s aesthetic with light and dark themes, setting an accent color, controlling the density, and rounded corners.

## Overview

At a high level, customize the theme by passing in an options object. If you followed the [ChatKit quickstart](/docs/guides/chatkit) to embed ChatKit in your frontend, use the React syntax below.

- **React**: Pass options to `useChatKit({...})`
- **Advanced integrations**: Set options with `chatkit.setOptions({...})`

In both integration types, the shape of the options object is the same.

## Explore customization options

Visit [ChatKit Studio](https://chatkit.studio) to see working implementations of ChatKit and interactive builders. If you like building by trying things rather than reading, these resources are a good starting point.

#### Explore ChatKit UI

[

chatkit.world

Play with an interactive demo of ChatKit.

](https://chatkit.world)[

Widget builder

Browse available widgets.

](https://widgets.chatkit.studio)[

ChatKit playground

Play with an interactive demo to learn by doing.

](https://chatkit.studio/playground)

#### See working examples

[

Samples on GitHub

See working examples of ChatKit and get inspired.

](https://github.com/openai/openai-chatkit-advanced-samples)[

Starter app repo

Clone a repo to start with a fully working template.

](https://github.com/openai/openai-chatkit-starter-app)

## Change the theme

Match the look and feel of your product by specifying colors, typography, and more. Below, we set to dark mode, change colors, round the corners, adjust the information density, and set the font.

For all theming options, see the [API reference](/chatkit-js-internal/api/openai/chatkit/type-aliases/themeoption/).

```jsx
const options: Partial<ChatKitOptions> = {
  theme: {
    colorScheme: "dark",
    color: {
      accent: {
        primary: "#2D8CFF",
        level: 2,
      },
    },
    radius: "round",
    density: "compact",
    typography: { fontFamily: "'Inter', sans-serif" },
  },
};
```

## Customize the start screen text

Let users know what to ask or guide their first input by changing the composer’s placeholder text.

```jsx
const options: Partial<ChatKitOptions> = {
  composer: {
    placeholder: "Ask anything about your data…",
  },
  startScreen: {
    greeting: "Welcome to FeedbackBot!",
  },
};
```

## Show starter prompts for new threads

Guide users on what to ask or do by suggesting prompt ideas when starting a conversation.

```js
const options: Partial<ChatKitOptions> = {
  startScreen: {
    greeting: "What can I help you build today?",
    prompts: [
      {
        name: "Check on the status of a ticket",
        prompt: "Can you help me check on the status of a ticket?",
        icon: "search",
      },
      {
        name: "Create Ticket",
        prompt: "Can you help me create a new support ticket?",
        icon: "write",
      },
    ],
  },
};
```

## Add custom buttons to the header

Custom header buttons help you add navigation, context, or actions relevant to your integration.

```jsx
const options: Partial<ChatKitOptions> = {
  header: {
    customButtonLeft: {
      icon: "settings-cog",
      onClick: () => openProfileSettings(),
    },
    customButtonRight: {
      icon: "home",
      onClick: () => openHomePage(),
    },
  },
};
```

## Enable file attachments

Attachments are disabled by default. To enable them, add attachments configuration. Unless you are doing a custom backend, you must use the `hosted` upload strategy. See the Python SDK docs for more information on other upload strategies work with a custom backend.

You can also control the number, size, and types of files that users can attach to messages.

```jsx
const options: Partial<ChatKitOptions> = {
  composer: {
    attachments: {
      uploadStrategy: { type: "hosted" },
      maxSize: 20 * 1024 * 1024, // 20MB per file
      maxCount: 3,
      accept: { "application/pdf": [".pdf"], "image/*": [".png", ".jpg"] },
    },
  },
};
```

## Enable @mentions in the composer with entity tags

Let users tag custom “entities” with @-mentions. This enables richer conversation context and interactivity.

- Use `onTagSearch` to return a list of entities based on the input query.
- Use `onClick` to handle the click event of an entity.

```jsx
const options: Partial<ChatKitOptions> = {
  entities: {
    async onTagSearch(query) {
      return [
        {
          id: "user_123",
          title: "Jane Doe",
          group: "People",
          interactive: true,
        },
        {
          id: "document_123",
          title: "Quarterly Plan",
          group: "Documents",
          interactive: true,
        },
      ];
    },
    onClick: (entity) => {
      navigateToEntity(entity.id);
    },
  },
};
```

## Customize how entity tags appear

You can customize the appearance of entity tags on mouseover using widgets. Show rich previews such as a business card, document summary, or image when the user hovers over an entity tag.

[

Widget builder

Browse available widgets.

](https://widgets.chatkit.studio)

```jsx
const options: Partial<ChatKitOptions> = {
  entities: {
    async onTagSearch() {
      /* ... */
    },
    onRequestPreview: async (entity) => ({
      preview: {
        type: "Card",
        children: [
          { type: "Text", value: `Profile: ${entity.title}` },
          { type: "Text", value: "Role: Developer" },
        ],
      },
    }),
  },
};
```

## Add custom tools to the composer

Enhance productivity by letting users trigger app-specific actions from the composer bar. The selected tool will be sent to the model as a tool preference.

```jsx
const options: Partial<ChatKitOptions> = {
  composer: {
    tools: [
      {
        id: "add-note",
        label: "Add Note",
        icon: "write",
        pinned: true,
      },
    ],
  },
};
```

## Toggle UI regions and features

Disable major UI regions and features if you need more customization over the options available in the header and want to implement your own instead. Disabling history can be useful when the concept of threads and history doesn't make sense for your use case—e.g., in a support chatbot.

```jsx
const options: Partial<ChatKitOptions> = {
  history: { enabled: false },
  header: { enabled: false },
};
```

## Override the locale

Override the default locale if you have an app-wide language setting. By default, the locale is set to the browser's locale.

```jsx
const options: Partial<ChatKitOptions> = {
  locale: "de-DE",
};
```

Was this page useful?

# ChatKit widgets

Learn how to design widgets in your chat experience.

Widgets are the containers and components that come with ChatKit. You can use prebuilt widgets, modify templates, or design your own to fully customize ChatKit in your product.

![widgets](https://cdn.openai.com/API/images/widget-graphic.png)

## Design widgets quickly

Use the [Widget Builder](https://widgets.chatkit.studio) in ChatKit Studio to experiment with card layouts, list rows, and preview components. When you have a design you like, copy the generated JSON into your integration and serve it from your backend.

## Upload assets

Upload assets to customize ChatKit widgets to match your product. ChatKit expects uploads (files and images) to be hosted by your backend before they are referenced in a message. Follow the [upload guide in the Python SDK](https://openai.github.io/chatkit-python/server) for a reference implementation.

ChatKit widgets can surface context, shortcuts, and interactive cards directly in the conversation. When a user clicks a widget button, your application receives a custom action payload so you can respond from your backend.

## Handle actions on your server

Widget actions allow users to trigger logic from the UI. Actions can be bound to different events on various widget nodes (e.g., button clicks) and then handled by your server or client integration.

Capture widget events with the `onAction` callback from `WidgetsOption` or equivalent React hook. Forward the action payload to your backend to handle actions.

```ts
chatkit.setOptions({
  widgets: {
    async onAction(action, item) {
      await fetch("/api/widget-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, itemId: item.id }),
      });
    },
  },
});
```

Looking for a full server example? See the [ChatKit Python SDK docs](https://openai.github.io/chatkit-python-sdk/guides/widget-actions) for an end-to-end walkthrough.

Learn more in the [actions docs](/docs/guides/chatkit-actions).

## Reference

We recommend getting started with the visual builders and tools above. Use the rest of this documentation to learn how widgets work and see all options.

Widgets are constructed with a single container (`WidgetRoot`), which contains many components (`WidgetNode`).

### Containers (`WidgetRoot`)

Containers have specific characteristics, like display status indicator text and primary actions.

- **Card** - A bounded container for widgets. Supports `status`, `confirm` and `cancel` fields for presenting status indicators and action buttons below the widget.

  - `children`: list\[WidgetNode\]
  - `size`: "sm" | "md" | "lg" | "full" (default: "md")
  - `padding`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `background`: str | `{ dark: str, light: str }` | None
  - `status`: `{ text: str, favicon?: str }` | `{ text: str, icon?: str }` | None
  - `collapsed`: bool | None
  - `asForm`: bool | None
  - `confirm`: `{ label: str, action: ActionConfig }` | None
  - `cancel`: `{ label: str, action: ActionConfig }` | None
  - `theme`: "light" | "dark" | None
  - `key`: str | None

- **ListView** – Displays a vertical list of items, each as a `ListViewItem`.

  - `children`: list\[ListViewItem\]
  - `limit`: int | "auto" | None
  - `status`: `{ text: str, favicon?: str }` | `{ text: str, icon?: str }` | None
  - `theme`: "light" | "dark" | None
  - `key`: str | None

### Components (`WidgetNode`)

The following widget types are supported. You can also browse components and use an interactive editor in the [components](https://widgets.chatkit.studio/components) section of the Widget Builder.

- **Badge** – A small label for status or metadata.

  - `label`: str
  - `color`: "secondary" | "success" | "danger" | "warning" | "info" | "discovery" | None
  - `variant`: "solid" | "soft" | "outline" | None
  - `pill`: bool | None
  - `size`: "sm" | "md" | "lg" | None
  - `key`: str | None

- **Box** – A flexible container for layout, supports direction, spacing, and styling.

  - `children`: list\[WidgetNode\] | None
  - `direction`: "row" | "column" | None
  - `align`: "start" | "center" | "end" | "baseline" | "stretch" | None
  - `justify`: "start" | "center" | "end" | "stretch" | "between" | "around" | "evenly" | None
  - `wrap`: "nowrap" | "wrap" | "wrap-reverse" | None
  - `flex`: int | str | None
  - `height`: float | str | None
  - `width`: float | str | None
  - `minHeight`: int | str | None
  - `minWidth`: int | str | None
  - `maxHeight`: int | str | None
  - `maxWidth`: int | str | None
  - `size`: float | str | None
  - `minSize`: int | str | None
  - `maxSize`: int | str | None
  - `gap`: int | str | None
  - `padding`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `margin`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `border`: int | `dict[str, Any]` | None (single border: `{ size: int, color?: str` | `{ dark: str, light: str }`, style?: "solid" | "dashed" | "dotted" | "double" | "groove" | "ridge" | "inset" | "outset" } `per-side`: `{ top?: int|dict, right?: int|dict, bottom?: int|dict, left?: int|dict, x?: int|dict, y?: int|dict }`)
  - `radius`: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "100%" | "none" | None
  - `background`: str | `{ dark: str, light: str }` | None
  - `aspectRatio`: float | str | None
  - `key`: str | None

- **Row** – Arranges children horizontally.

  - `children`: list\[WidgetNode\] | None
  - `gap`: int | str | None
  - `padding`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `align`: "start" | "center" | "end" | "baseline" | "stretch" | None
  - `justify`: "start" | "center" | "end" | "stretch" | "between" | "around" | "evenly" | None
  - `flex`: int | str | None
  - `height`: float | str | None
  - `width`: float | str | None
  - `minHeight`: int | str | None
  - `minWidth`: int | str | None
  - `maxHeight`: int | str | None
  - `maxWidth`: int | str | None
  - `size`: float | str | None
  - `minSize`: int | str | None
  - `maxSize`: int | str | None
  - `margin`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `border`: int | dict\[str, Any\] | None (single border: `{ size: int, color?: str | { dark: str, light: str }, style?: "solid" | "dashed" | "dotted" | "double" | "groove" | "ridge" | "inset" | "outset" }` per-side: `{ top?: int|dict, right?: int|dict, bottom?: int|dict, left?: int|dict, x?: int|dict, y?: int|dict }`)
  - `radius`: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "100%" | "none" | None
  - `background`: str | `{ dark: str, light: str }` | None
  - `aspectRatio`: float | str | None
  - `key`: str | None

- **Col** – Arranges children vertically.

  - `children`: list\[WidgetNode\] | None
  - `gap`: int | str | None
  - `padding`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `align`: "start" | "center" | "end" | "baseline" | "stretch" | None
  - `justify`: "start" | "center" | "end" | "stretch" | "between" | "around" | "evenly" | None
  - `wrap`: "nowrap" | "wrap" | "wrap-reverse" | None
  - `flex`: int | str | None
  - `height`: float | str | None
  - `width`: float | str | None
  - `minHeight`: int | str | None
  - `minWidth`: int | str | None
  - `maxHeight`: int | str | None
  - `maxWidth`: int | str | None
  - `size`: float | str | None
  - `minSize`: int | str | None
  - `maxSize`: int | str | None
  - `margin`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `border`: int | dict\[str, Any\] | None (single border: `{ size: int, color?: str | { dark: str, light: str }, style?: "solid" | "dashed" | "dotted" | "double" | "groove" | "ridge" | "inset" | "outset" }` per-side: `{ top?: int|dict, right?: int|dict, bottom?: int|dict, left?: int|dict, x?: int|dict, y?: int|dict }`)
  - `radius`: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "100%" | "none" | None
  - `background`: str | `{ dark: str, light: str }` | None
  - `aspectRatio`: float | str | None
  - `key`: str | None

- **Button** – A flexible action button.

  - `submit`: bool | None
  - `style`: "primary" | "secondary" | None
  - `label`: str
  - `onClickAction`: ActionConfig
  - `iconStart`: str | None
  - `iconEnd`: str | None
  - `color`: "primary" | "secondary" | "info" | "discovery" | "success" | "caution" | "warning" | "danger" | None
  - `variant`: "solid" | "soft" | "outline" | "ghost" | None
  - `size`: "3xs" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | None
  - `pill`: bool | None
  - `block`: bool | None
  - `uniform`: bool | None
  - `iconSize`: "sm" | "md" | "lg" | "xl" | "2xl" | None
  - `key`: str | None

- **Caption** – Smaller, supporting text.

  - `value`: str
  - `size`: "sm" | "md" | "lg" | None
  - `weight`: "normal" | "medium" | "semibold" | "bold" | None
  - `textAlign`: "start" | "center" | "end" | None
  - `color`: str | `{ dark: str, light: str }` | None
  - `truncate`: bool | None
  - `maxLines`: int | None
  - `key`: str | None

- **DatePicker** – A date input with a dropdown calendar.

  - `onChangeAction`: ActionConfig | None
  - `name`: str
  - `min`: datetime | None
  - `max`: datetime | None
  - `side`: "top" | "bottom" | "left" | "right" | None
  - `align`: "start" | "center" | "end" | None
  - `placeholder`: str | None
  - `defaultValue`: datetime | None
  - `variant`: "solid" | "soft" | "outline" | "ghost" | None
  - `size`: "3xs" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | None
  - `pill`: bool | None
  - `block`: bool | None
  - `clearable`: bool | None
  - `disabled`: bool | None
  - `key`: str | None

- **Divider** – A horizontal or vertical separator.

  - `spacing`: int | str | None
  - `color`: str | `{ dark: str, light: str }` | None
  - `size`: int | str | None
  - `flush`: bool | None
  - `key`: str | None

- **Icon** – Displays an icon by name.

  - `name`: str
  - `color`: str | `{ dark: str, light: str }` | None
  - `size`: "xs" | "sm" | "md" | "lg" | "xl" | None
  - `key`: str | None

- **Image** – Displays an image with optional styling, fit, and position.

  - `size`: int | str | None
  - `height`: int | str | None
  - `width`: int | str | None
  - `minHeight`: int | str | None
  - `minWidth`: int | str | None
  - `maxHeight`: int | str | None
  - `maxWidth`: int | str | None
  - `minSize`: int | str | None
  - `maxSize`: int | str | None
  - `radius`: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "100%" | "none" | None
  - `background`: str | `{ dark: str, light: str }` | None
  - `margin`: int | str | dict\[str, int | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `aspectRatio`: float | str | None
  - `flex`: int | str | None
  - `src`: str
  - `alt`: str | None
  - `fit`: "none" | "cover" | "contain" | "fill" | "scale-down" | None
  - `position`: "center" | "top" | "bottom" | "left" | "right" | "top left" | "top right" | "bottom left" | "bottom right" | None
  - `frame`: bool | None
  - `flush`: bool | None
  - `key`: str | None

- **ListView** – Displays a vertical list of items.

  - `children`: list\[ListViewItem\] | None
  - `limit`: int | "auto" | None
  - `status`: dict\[str, Any\] | None (shape: `{ text: str, favicon?: str }`)
  - `theme`: "light" | "dark" | None
  - `key`: str | None

- **ListViewItem** – An item in a `ListView` with optional action.

  - `children`: list\[WidgetNode\] | None
  - `onClickAction`: ActionConfig | None
  - `gap`: int | str | None
  - `align`: "start" | "center" | "end" | "baseline" | "stretch" | None
  - `key`: str | None

- **Markdown** – Renders markdown-formatted text, supports streaming updates.

  - `value`: str
  - `streaming`: bool | None
  - `key`: str | None

- **Select** – A dropdown single-select input.

  - `options`: list\[dict\[str, str\]\] (each option: `{ label: str, value: str }`)
  - `onChangeAction`: ActionConfig | None
  - `name`: str
  - `placeholder`: str | None
  - `defaultValue`: str | None
  - `variant`: "solid" | "soft" | "outline" | "ghost" | None
  - `size`: "3xs" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | None
  - `pill`: bool | None
  - `block`: bool | None
  - `clearable`: bool | None
  - `disabled`: bool | None
  - `key`: str | None

- **Spacer** – Flexible empty space used in layouts.

  - `minSize`: int | str | None
  - `key`: str | None

- **Text** – Displays plain text (use `Markdown` for markdown rendering). Supports streaming updates.

  - `value`: str
  - `color`: str | `{ dark: str, light: str }` | None
  - `width`: float | str | None
  - `size`: "xs" | "sm" | "md" | "lg" | "xl" | None
  - `weight`: "normal" | "medium" | "semibold" | "bold" | None
  - `textAlign`: "start" | "center" | "end" | None
  - `italic`: bool | None
  - `lineThrough`: bool | None
  - `truncate`: bool | None
  - `minLines`: int | None
  - `maxLines`: int | None
  - `streaming`: bool | None
  - `editable`: bool | dict\[str, Any\] | None (when dict: `{ name: str, autoComplete?: str, autoFocus?: bool, autoSelect?: bool, allowAutofillExtensions?: bool, required?: bool, placeholder?: str, pattern?: str }`)
  - `key`: str | None

- **Title** – Prominent heading text.

  - `value`: str
  - `size`: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | None
  - `weight`: "normal" | "medium" | "semibold" | "bold" | None
  - `textAlign`: "start" | "center" | "end" | None
  - `color`: str | `{ dark: str, light: str }` | None
  - `truncate`: bool | None
  - `maxLines`: int | None
  - `key`: str | None

- **Form** – A layout container that can submit an action.

  - `onSubmitAction`: ActionConfig
  - `children`: list\[WidgetNode\] | None
  - `align`: "start" | "center" | "end" | "baseline" | "stretch" | None
  - `justify`: "start" | "center" | "end" | "stretch" | "between" | "around" | "evenly" | None
  - `flex`: int | str | None
  - `gap`: int | str | None
  - `height`: float | str | None
  - `width`: float | str | None
  - `minHeight`: int | str | None
  - `minWidth`: int | str | None
  - `maxHeight`: int | str | None
  - `maxWidth`: int | str | None
  - `size`: float | str | None
  - `minSize`: int | str | None
  - `maxSize`: int | str | None
  - `padding`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `margin`: float | str | dict\[str, float | str\] | None (keys: `top`, `right`, `bottom`, `left`, `x`, `y`)
  - `border`: int | dict\[str, Any\] | None (single border: `{ size: int, color?: str | { dark: str, light: str }, style?: "solid" | "dashed" | "dotted" | "double" | "groove" | "ridge" | "inset" | "outset" }` per-side: `{ top?: int|dict, right?: int|dict, bottom?: int|dict, left?: int|dict, x?: int|dict, y?: int|dict }`)
  - `radius`: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "100%" | "none" | None
  - `background`: str | `{ dark: str, light: str }` | None
  - `key`: str | None

- **Transition** – Wraps content that may animate.

  - `children`: WidgetNode | None
  - `key`: str | None

Was this page useful?

# Actions in ChatKit

Trigger actions on the backend from user interactions in your chat.

Actions are a way for the ChatKit SDK frontend to trigger a streaming response without the user submitting a message. They can also be used to trigger side-effects outside ChatKit SDK.

## Triggering actions

### In response to user interaction with widgets

Actions can be triggered by attaching an `ActionConfig` to any widget node that supports it. For example, you can respond to click events on Buttons. When a user clicks on this button, the action will be sent to your server where you can update the widget, run inference, stream new thread items, etc.

```python
Button(
    label="Example",
    onClickAction=ActionConfig(
      type="example",
      payload={"id": 123},
    )
)
```

Actions can also be sent imperatively by your frontend with `sendAction()`. This is probably most useful when you need ChatKit to respond to interaction happening outside ChatKit, but it can also be used to chain actions when you need to respond on both the client and the server (more on that below).

```tsx
await chatKit.sendAction({
  type: "example",
  payload: { id: 123 },
});
```

## Handling actions

### On the server

By default, actions are sent to your server. You can handle actions on your server by implementing the `action` method on `ChatKitServer`.

```python
class MyChatKitServer(ChatKitServer[RequestContext])
    async def action(
        self,
        thread: ThreadMetadata,
        action: Action[str, Any],
        sender: WidgetItem | None,
        context: RequestContext,
    ) -> AsyncIterator[Event]:
        if action.type == "example":
          await do_thing(action.payload['id'])

          # often you'll want to add a HiddenContextItem so the model
          # can see that the user did something
          await self.store.add_thread_item(
              thread.id,
              HiddenContextItem(
                  id="item_123",
                  created_at=datetime.now(),
                  content=(
                      "<USER_ACTION>The user did a thing</USER_ACTION>"
                  ),
              ),
              context,
          )

          # then you might want to run inference to stream a response
          # back to the user.
          async for e in self.generate(context, thread):
              yield e
```

**NOTE:** As with any client/server interaction, actions and their payloads are sent by the client and should be treated as untrusted data.

### Client

Sometimes you’ll want to handle actions in your client integration. To do that you need to specify that the action should be sent to your client-side action handler by adding `handler="client` to the `ActionConfig`.

```python
Button(
    label="Example",
    onClickAction=ActionConfig(
      type="example",
      payload={"id": 123},
      handler="client"
    )
)
```

Then, when the action is triggered, it will then be passed to a callback that you provide when instantiating ChatKit.

```ts
async function handleWidgetAction(action: {type: string, Record<string, unknown>}) {
  if (action.type === "example") {
    const res = await doSomething(action)

    // You can fire off actions to your server from here as well.
    // e.g. if you want to stream new thread items or update a widget.
    await chatKit.sendAction({
      type: "example_complete",
      payload: res
    })
  }
}

chatKit.setOptions({
  // other options...
  widgets: { onAction: handleWidgetAction }
})
```

## Strongly typed actions

By default `Action` and `ActionConfig` are not strongly typed. However, we do expose a `create` helper on `Action` making it easy to generate `ActionConfig`s from a set of strongly-typed actions.

```python
class ExamplePayload(BaseModel)
    id: int

ExampleAction = Action[Literal["example"], ExamplePayload]
OtherAction = Action[Literal["other"], None]

AppAction = Annotated[
  ExampleAction
  | OtherAction,
  Field(discriminator="type"),
]

ActionAdapter: TypeAdapter[AppAction] = TypeAdapter(AppAction)

def parse_app_action(action: Action[str, Any]): AppAction
  return ActionAdapter.model_validate(action)

# Usage in a widget
# Action provides a create helper which makes it easy to generate
# ActionConfigs from strongly typed actions.
Button(
    label="Example",
    onClickAction=ExampleAction.create(ExamplePayload(id=123))
)

# usage in action handler
class MyChatKitServer(ChatKitServer[RequestContext])
    async def action(
        self,
        thread: ThreadMetadata,
        action: Action[str, Any],
        sender: WidgetItem | None,
        context: RequestContext,
    ) -> AsyncIterator[Event]:
        # add custom error handling if needed
        app_action = parse_app_action(action)
        if (app_action.type == "example"):
            await do_thing(app_action.payload.id)
```

## Use widgets and actions to create custom forms

When widget nodes that take user input are mounted inside a `Form`, the values from those fields will be included in the `payload` of all actions that originate from within the `Form`.

Form values are keyed in the `payload` by their `name` e.g.

- `Select(name="title")` → `action.payload.title`
- `Select(name="todo.title")` → `action.payload.todo.title`

```python
Form(
	direction="col",
	validation="native"
  onSubmitAction=ActionConfig(
	  type="update_todo",
	  payload={"id": todo.id}
  ),
  children=[
    Title(value="Edit Todo"),

    Text(value="Title", color="secondary", size="sm"),
    Text(
      value=todo.title,
      editable=EditableProps(name="title", required=True),
    )

    Text(value="Description", color="secondary", size="sm"),
    Text(
      value=todo.description,
      editable=EditableProps(name="description"),
    ),

    Button(label="Save", type="submit")
  ]
)

class MyChatKitServer(ChatKitServer[RequestContext])
    async def action(
        self,
        thread: ThreadMetadata,
        action: Action[str, Any],
        sender: WidgetItem | None,
        context: RequestContext,
    ) -> AsyncIterator[Event]:
        if (action.type == "update_todo"):
          id = action.payload['id']
          # Any action that originates from within the Form will
          # include title and description
          title = action.payload['title']
          description = action.payload['description']

	        # ...
```

### Validation

`Form` uses basic native form validation; enforcing `required` and `pattern` on fields where they are configured and blocking submission when the form has any invalid field.

We may add new validation modes with better UX, more expressive validation, custom error display, etc in the future. Until then, widgets are not a great medium for complex forms with tricky validation. If you have this need, a better pattern would be to use client side action handling to trigger a modal, show a custom form there, then pass the result back into ChatKit with `sendAction`.

### Treating `Card` as a `Form`

You can pass `asForm=True` to `Card` and it will behave as a `Form`, running validation and passing collected fields to the Card’s `confirm` action.

### Payload key collisions

If there is a naming collision with some other existing pre-defined key on your payload, the form value will be ignored. This is probably a bug, so we’ll emit an `error` event when we see this.

## Control loading state interactions in widgets

Use `ActionConfig.loadingBehavior` to control how actions trigger different loading states in a widget.

```python
Button(
    label="This make take a while...",
    onClickAction=ActionConfig(
      type="long_running_action_that_should_block_other_ui_interactions",
      loadingBehavior="container"
    )
)
```

| Value     | Behavior                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------- |
| auto      | The action will adapt to how it’s being used. (default)                                                                         |
| self      | The action triggers loading state on the widget node that the action was bound to.                                              |
| container | The action triggers loading state on the entire widget container. This causes the widget to fade out slightly and become inert. |
| none      | No loading state                                                                                                                |

### Using `auto` behavior

Generally, we recommend using `auto`, which is the default. `auto` triggers loading states based on where the action is bound, for example:

- `Button.onClickAction` → `self`
- `Select.onChangeAction` → `none`
- `Card.confirm.action` → `container`

Was this page useful?

# Advanced integrations with ChatKit

Use your own infrastructure with ChatKit for more customization.

When you need full control—custom authentication, data residency, on‑prem deployment, or bespoke agent orchestration—you can run ChatKit on your own infrastructure. Use OpenAI's advanced self‑hosted option to use your own server and customized ChatKit.

Our recommended ChatKit integration helps you get started quickly: embed a chat widget, customize its look and feel, let OpenAI host and scale the backend. [Use simpler integration →](/docs/guides/chatkit)

## Run ChatKit on your own infrastructure

At a high level, an advanced ChatKit integration is a process of building your own ChatKit server and adding widgets to build out your chat surface. You'll use OpenAI APIs and your ChatKit server to build a custom chat powered by OpenAI models.

![OpenAI-hosted ChatKit](https://cdn.openai.com/API/docs/images/self-hosted.png)

## Set up your ChatKit server

Follow the [server guide on GitHub](https://github.com/openai/chatkit-python/blob/main/docs/server.md) to learn how to handle incoming requests, run tools, and stream results back to the client. The snippets below highlight the main components.

### 1\. Install the server package

```bash
pip install openai-chatkit
```

### 2\. Implement a server class

`ChatKitServer` drives the conversation. Override `respond` to stream events whenever a user message or client tool output arrives. Helpers like `stream_agent_response` make it simple to connect to the Agents SDK.

```python
class MyChatKitServer(ChatKitServer):
    def __init__(self, data_store: Store, file_store: FileStore | None = None):
        super().__init__(data_store, file_store)

    assistant_agent = Agent[AgentContext](
        model="gpt-4.1",
        name="Assistant",
        instructions="You are a helpful assistant",
    )

    async def respond(
        self,
        thread: ThreadMetadata,
        input: UserMessageItem | ClientToolCallOutputItem,
        context: Any,
    ) -> AsyncIterator[Event]:
        agent_context = AgentContext(
            thread=thread,
            store=self.store,
            request_context=context,
        )
        result = Runner.run_streamed(
            self.assistant_agent,
            await to_input_item(input, self.to_message_content),
            context=agent_context,
        )
        async for event in stream_agent_response(agent_context, result):
            yield event

    async def to_message_content(
        self, input: FilePart | ImagePart
    ) -> ResponseInputContentParam:
        raise NotImplementedError()
```

### 3\. Expose the endpoint

Use your framework of choice to forward HTTP requests to the server instance. For example, with FastAPI:

```python
app = FastAPI()
data_store = SQLiteStore()
file_store = DiskFileStore(data_store)
server = MyChatKitServer(data_store, file_store)

@app.post("/chatkit")
async def chatkit_endpoint(request: Request):
    result = await server.process(await request.body(), {})
    if isinstance(result, StreamingResult):
        return StreamingResponse(result, media_type="text/event-stream")
    return Response(content=result.json, media_type="application/json")
```

### 4\. Establish data store contract

Implement `chatkit.store.Store` to persist threads, messages, and files using your preferred database. The default example uses SQLite for local development. Consider storing the models as JSON blobs so library updates can evolve the schema without migrations.

### 5\. Provide file store contract

Provide a `FileStore` implementation if you support uploads. ChatKit works with direct uploads (the client POSTs the file to your endpoint) or two-phase uploads (the client requests a signed URL, then uploads to cloud storage). Expose previews to support inline thumbnails and handle deletions when threads are removed.

### 6\. Trigger client tools from the server

Client tools must be registered both in the client options and on your agent. Use `ctx.context.client_tool_call` to enqueue a call from an Agents SDK tool.

```python
@function_tool(description_override="Add an item to the user's todo list.")
async def add_to_todo_list(ctx: RunContextWrapper[AgentContext], item: str) -> None:
    ctx.context.client_tool_call = ClientToolCall(
        name="add_to_todo_list",
        arguments={"item": item},
    )

assistant_agent = Agent[AgentContext](
    model="gpt-4.1",
    name="Assistant",
    instructions="You are a helpful assistant",
    tools=[add_to_todo_list],
    tool_use_behavior=StopAtTools(stop_at_tool_names=[add_to_todo_list.name]),
)
```

### 7\. Use thread metadata and state

Use `thread.metadata` to store server-side state such as the previous Responses API run ID or custom labels. Metadata is not exposed to the client but is available in every `respond` call.

### 8\. Get tool status updates

Long-running tools can stream progress to the UI with `ProgressUpdateEvent`. ChatKit replaces the progress event with the next assistant message or widget output.

### 9\. Using server context

Pass a custom context object to `server.process(body, context)` to enforce permissions or propagate user identity through your store and file store implementations.

## Add inline interactive widgets

Widgets let agents surface rich UI inside the chat surface. Use them for cards, forms, text blocks, lists, and other layouts. The helper `stream_widget` can render a widget immediately or stream updates as they arrive.

```python
async def respond(
    self,
    thread: ThreadMetadata,
    input: UserMessageItem | ClientToolCallOutputItem,
    context: Any,
) -> AsyncIterator[Event]:
    widget = Card(
        children=[Text(
            id="description",
            value="Generated summary",
        )]
    )
    async for event in stream_widget(
        thread,
        widget,
        generate_id=lambda item_type: self.store.generate_item_id(item_type, thread, context),
    ):
        yield event
```

ChatKit ships with a wide set of widget nodes (cards, lists, forms, text, buttons, and more). See [widgets guide on GitHub](https://github.com/openai/chatkit-python/blob/main/docs/widgets.md) for all components, props, and streaming guidance.

See the [Widget Builder](https://widgets.chatkit.studio/) to explore and create widgets in an interactive UI.

## Use actions

Actions let the ChatKit UI trigger work without sending a user message. Attach an `ActionConfig` to any widget node that supports it—buttons, selects, and other controls can stream new thread items or update widgets in place. When a widget lives inside a `Form`, ChatKit includes the collected form values in the action payload.

On the server, implement the `action` method on `ChatKitServer` to process the payload and optionally stream additional events. You can also handle actions on the client by setting `handler="client"` and responding in JavaScript before forwarding follow-up work to the server.

See the [actions guide on GitHub](https://github.com/openai/chatkit-python/blob/main/docs/actions.md) for patterns like chaining actions, creating strongly typed payloads, and coordinating client/server handlers.

## Resources

Use the following resources and reference to complete your integration.

### Design resources

- Download [OpenAI Sans Variable](https://drive.google.com/file/d/10-dMu1Oknxg3cNPHZOda9a1nEkSwSXE1/view?usp=sharing).
- Duplicate the file and customize components for your product.

### Events reference

ChatKit emits `CustomEvent` instances from the Web Component. The payload shapes are:

```ts
type Events = {
  "chatkit.error": CustomEvent<{ error: Error }>;
  "chatkit.response.start": CustomEvent<void>;
  "chatkit.response.end": CustomEvent<void>;
  "chatkit.thread.change": CustomEvent<{ threadId: string | null }>;
  "chatkit.log": CustomEvent<{ name: string; data?: Record<string, unknown> }>;
};
```

### Options reference

| Option        | Type                     | Description                                                  | Default                                                  |
| ------------- | ------------------------ | ------------------------------------------------------------ | -------------------------------------------------------- | ------- |
| apiURL        | string                   | Endpoint that implements the ChatKit server protocol.        | required                                                 |
| fetch         | typeof fetch             | Override fetch calls (for custom headers or auth).           | window.fetch                                             |
| theme         | "light"                  | "dark"                                                       | UI theme.                                                | "light" |
| initialThread | string                   | null                                                         | Thread to open on mount; null shows the new thread view. | null    |
| clientTools   | Record<string, Function> | Client-executed tools exposed to the model.                  |                                                          |
| header        | object                   | boolean                                                      | Header configuration or false to hide the header.        | true    |
| newThreadView | object                   | Customize greeting text and starter prompts.                 |                                                          |
| messages      | object                   | Configure message affordances (feedback, annotations, etc.). |                                                          |
| composer      | object                   | Control attachments, entity tags, and placeholder text.      |                                                          |
| entities      | object                   | Callbacks for entity lookup, click handling, and previews.   |                                                          |

Was this page useful?

# Important Information for Agents SDK

Agent Builder

Beta

=====================

Visually assemble, debug, and export multi-step agent workflows from the playground.

**Agent Builder** is a visual canvas for building multi-step agent workflows.

You can start from templates, drag and drop nodes for each step in your workflow, provide typed inputs and outputs, and preview runs using live data. When you're ready to deploy, embed the workflow into your site with ChatKit, or download the SDK code to run it yourself.

Use this guide to learn the process and parts of building agents.

## Agents and workflows

To build useful agents, you create workflows for them. A **workflow** is a combination of agents, tools, and control-flow logic. A workflow encapsulates all steps and actions involved in handling your tasks or powering your chats, with working code you can deploy when you're ready.

[Open Agent Builder](/agent-builder)

There are three main steps in building agents to handle tasks:

1.  Design a workflow in [Agent Builder](/agent-builder). This defines your agents and how they'll work.
2.  Publish your workflow. It's an object with an ID and versioning.
3.  Deploy your workflow. Pass the ID into your [ChatKit](/docs/guides/chatkit) integration, or download the Agents SDK code to deploy your workflow yourself.

## Compose with nodes

In Agent Builder, insert and connect nodes to create your workflow. Each connection between nodes becomes a typed edge. Click a node to configure its inputs and outputs, observe the data contract between steps, and ensure downstream nodes receive the properties they expect.

### Examples and templates

Agent Builder provides templates for common workflow patterns. Start with a template to see how nodes work together, or start from scratch.

Here's a homework helper workflow. It uses agents to take questions, reframe them for better answers, route them to other specialized agents, and return an answer.

![prompts chat](https://cdn.openai.com/API/docs/images/homework-helper2.png)

### Available nodes

Nodes are the building blocks for agents. To see all available nodes and their configuration options, see the [node reference documentation](/docs/guides/node-reference).

### Preview and debug

As you build, you can test your workflow by using the **Preview** feature. Here, you can interactively run your workflow, attach sample files, and observe the execution of each node.

### Safety and risks

Building agent workflows comes with risks, like prompt injection and data leakage. See [safety in building agents](/docs/guides/agent-builder-safety) to learn about and help mitigate the risks of agent workflows.

### Evaluate your workflow

Run [trace graders](/docs/guides/trace-grading) inside of Agent Builder. In the top navigation, click **Evaluate**. Here, you can select a trace (or set of traces) and run custom graders to assess overall workflow performance.

## Publish your workflow

Agent Builder autosaves your work as you go. When you're happy with your workflow, publish it to create a new major version that acts as a snapshot. You can then use your workflow in [ChatKit](/docs/guides/chatkit), an OpenAI framework for embedding chat experiences.

You can create new versions or specify an older version in your API calls.

## Deploy in your product

When you're ready to implement the agent workflow you created, click **Code** in the top navigation. You have two options for implementing your workflow in production:

**ChatKit**: Follow the [ChatKit quickstart](/docs/guides/chatkit) and pass in your workflow ID to embed this workflow into your application. If you're not sure, we recommend this option.

**Advanced integration**: Copy the workflow code and use it anywhere. You can run ChatKit on your own infrastructure and use the Agents SDK to build and customize agent chat experiences.

## Next steps

Now that you've created an agent workflow, bring it into your product with ChatKit.

- [ChatKit quickstart](/docs/guides/chatkit) →
- [Advanced integration](/docs/guides/custom-chatkit) →

Was this page useful?

Node reference

Beta

======================

Explore all available nodes for composing workflows in Agent Builder.

[Agent Builder](/agent-builder) is a visual canvas for composing agentic worfklows. Workflows are made up of nodes and connections that control the sequence and flow. Insert nodes, then configure and connect them to define the process you want your agents to follow.

Explore all available nodes below. To learn more, read the [Agent Builder guide](/docs/guides/agent-builder).

### Core nodes

Get started with basic building blocks. All workflows have start and agent nodes.

![core nodes](https://cdn.openai.com/API/docs/images/core-nodes2.png)

#### Start

Define inputs to your workflow. For user input in a chat workflow, start nodes do two things:

- Append the user input to the conversation history
- Expose `input_as_text` to represent the text contents of this input

All chat start nodes have `input_as_text` as an input variable. You can add state variables too.

#### Agent

Define instructions, tools, and model configuration, or attach evaluations.

Keep each agent well defined in scope. In our homework helper example, we use one agent to rewrite the user's query for more specificity and relevance with the knowledge base. We use another agent to classify the query as either Q&A or fact-finding, and another agent to field each type of question.

Add model behavior instructions and user messages as you would with any other model prompt. To pipe output from a previous step, you can add it as context.

You can have as many agent nodes as you'd like.

#### Note

Leave comments and explanations about your workflow. Unlike other nodes, notes don't _do_ anything in the flow. They're just helpful commentary for you and your team.

### Tool nodes

Tool nodes let you equip your agents with tools and external services. You can retrieve data, monitor for misuse, and connect to external services.

![tool nodes](https://cdn.openai.com/API/docs/images/tool-nodes2.png)

#### File search

Retrieve data from vector stores you've created in the OpenAI platform. Search by vector store ID, and add a query for what the model should search for. You can use variables to include output from previous nodes in the workflow.

See the [file search documentation](/docs/guides/tools-file-search) to set up vector stores and see supported file types.

To search outside of your hosted storage with OpenAI, use [MCP](/docs/guides/node-reference#mcp) instead.

#### Guardrails

Set up input monitors for unwanted inputs such as personally identifiable information (PII), jailbreaks, hallucinations, and other misuse.

Guardrails are pass/fail by default, meaning they test the output from a previous node, and you define what happens next. When there's a guardrails failure, we recommend either ending the workflow or returning to the previous step with a reminder of safe use.

#### MCP

Call third-party tools and services. Connect with OpenAI connectors or third-party servers, or add your own server. MCP connections are helpful in a workflow that needs to read or search data in another application, like Gmail or Zapier.

Browse options in the Agent Builder. To learn more about MCP, see the [connectors and MCP documentation](/docs/guides/tools-connectors-mcp).

### Logic nodes

![logic nodes](https://cdn.openai.com/API/docs/images/logic-nodes.png)

Logic nodes let you write custom logic and define the control flow—for example, looping on custom conditions, or asking the user for approval before continuing an operation.

#### If/else

Add conditional logic. Use [Common Expression Language](https://cel.dev/) (CEL) to create a custom expression. Useful for defining what to do with input that's been sorted into classifications.

For example, if an agent classifies input as Q&A, route that query to the Q&A agent for a straightforward answer. If it's an open-ended query, route to an agent that finds relevant facts. Else, end the workflow.

#### While

Loop on custom conditions. Use [Common Expression Language](https://cel.dev/) (CEL) to create a custom expression. Useful for checking whether a condition is still true.

#### Human approval

Defer to end-users for approval. Useful for workflows where agents draft work that could use a human review before it goes out.

For example, picture an agent workflow that sends emails on your behalf. You'd include an agent node that outputs an email widget, then a human approval node immediately following. You can configure the human approval node to ask, "Would you like me to send this email?" and, if approved, proceeds to an MCP node that connects to Gmail.

### Data nodes

Data nodes let you define and manipulate data in your workflow. Reshape outputs or define global variables for use across your workflow.

![data nodes](https://cdn.openai.com/API/docs/images/data-nodes.png)

#### Transform

Reshape outputs (e.g., object → array). Useful for enforcing types to adhere to your schema or reshaping outputs for agents to read and understand as inputs.

#### Set state

Define global variables for use across the workflow. Useful for when an agent takes input and outputs something new that you'll want to use throughout the workflow. You can define that output as a new global variable.

Was this page useful?

Safety in building agents

Beta

=================================

Minimize prompt injections and other risks when building agents.

As you build and deploy agents with [Agent Builder](/docs/guides/agent-builder), it's important to understand the risks. Learn about risk types and how to mitigate them when building multi-agent workflows.

## Types of risk

Certain agent workflow patterns are more vulnerable to risk. In chat workflows, two important considerations are protecting user input and being careful about MCP tool calling.

### Prompt injections

**Prompt injections** are a common and dangerous type of attack. A prompt injection happens when untrusted text or data enters an AI system, and malicious contents in that text or data attempt to override instructions to the AI. The end goals of prompt injections vary but can include exfiltrating private data via downstream tool calls, taking misaligned actions, or otherwise changing model behavior in an unintended way. For example, a prompt might trick a data lookup agent into sending raw customer records instead of the intended summary. See an example in context in the [Codex internet access docs](https://developers.openai.com/codex/cloud/internet-access/).

### Private data leakage

**Private data leakage**, when an agent accidentally shares private data, is also a risk to guard against. It's possible for a model to leak private data in a way that's not intended, without an attacker behind it. For example, a model may send more data to an MCP than the user expected or intended. While guardrails provide better control to limit the information included in context, you don't have full control over what the model chooses to share with connected MCPs.

Use the following guidance to reduce the attack surface and mitigate these risks. However, _even with these mitigations_, agents won’t be perfect and can still make mistakes or be tricked; as a result, it's important to understand these risks and use caution in what access you give agents and how you apply agents.

## Don't use untrusted variables in developer messages

Because developer messages take precedence over user and assistant messages, injecting untrusted input directly into developer messages gives attackers the highest degree of control. Pass untrusted inputs through user messages to limit their influence. This is especially important for workflows where user inputs are passed to sensitive tools or privileged contexts.

## Use structured outputs to constrain data flow

Prompt injections often rely on the model freely generating unexpected text or commands that propagate downstream. By defining structured outputs between nodes (e.g., enums, fixed schemas, required field names), you eliminate freeform channels that attackers can exploit to smuggle instructions or data.

## Steer the agent with clear guidance and examples

Agent workflows may do something you don't want due to hallucination, misunderstanding, ambiguous user input, etc. For example, an agent may offer a refund it's not supposed to or delete information it shouldn't. The best way to mitigate this risk is to strengthen your prompts with good documentation of your desired policies and clear examples. Anticipate unintended scenarios and provide examples so the agent knows what to do in these cases.

## Use GPT-5 or GPT-5-mini

These models are more disciplined about following developer instructions and exhibit stronger robustness against jailbreaks and indirect prompt injections. Configure these models at the agent node level for a more resilient default posture, especially for higher-risk workflows.

## Keep tool approvals on

When using MCP tools, always enable tool approvals so end users can review and confirm every operation, including reads and writes. In Agent Builder, use the [human approval](/docs/guides/node-reference#human-approval) node.

## Use guardrails for user inputs

Sanitize incoming inputs using built-in [guardrails](/docs/guides/node-reference#guardrails) to redact personally identifiable information (PII) and detect jailbreak attempts. While the guardrails nodes in Agent Builder alone are not foolproof, they're an effective first wave of protection.

## Run trace graders and evals

If you understand what models are doing, you can better catch and prevent mistakes. Use [evals](/docs/guides/evaluation-getting-started) to evaluate and improve performance. Trace grading provides scores and annotations to specific parts of an agent's trace—such as decisions, tool calls, or reasoning steps—to assess where the agent performed well or made mistakes.

## Combine techniques

By combining these techniques and hardening critical steps, you can significantly reduce risks of prompt injection, malicious tool use, or unexpected agent behavior.

Design workflows so untrusted data never directly drives agent behavior. Extract only specific structured fields (e.g., enums or validated JSON) from external inputs to limit injection risk from flowing between nodes. Use guardrails, tool confirmations, and variables passed via user messages to validate inputs.

Risk rises when agents process arbitrary text that influences tool calls. Structured outputs and isolation greatly reduce, _but don’t fully remove_, this risk.

Was this page useful?

# Agents SDK

Learn how to build agents with the OpenAI Agents SDK.

Welcome to the OpenAI Agents SDK. This library makes it straightforward to build agentic applications—where a model can use additional context and tools, hand off to other specialized agents, stream partial results, and keep a full trace of what happened.

## Download and installation

Access the latest version in the following GitHub repositories:

- [Agents SDK Python](https://github.com/openai/openai-agents-python)
- [Agents SDK TypeScript](https://openai.github.io/openai-agents-js)

## Documentation

Documentation for the Agents SDK lives [OpenAI Developers](https://developers.openai.com). Use quickstarts, guides, apps, and demos all in one place, under the [agents topic](https://developers.openai.com).

Was this page useful?

# Important Information About Streaming Responses

Streaming
The Agents SDK can deliver output from the model and other execution steps incrementally. Streaming keeps your UI responsive and avoids waiting for the entire final result before updating the user.
Enabling streaming
Pass a { stream: true } option to Runner.run() to obtain a streaming object rather than a full result:
Enabling streaming
import { Agent, run } from '@openai/agents';

const agent = new Agent({
name: 'Storyteller',
instructions:
'You are a storyteller. You will be given a topic and you will tell a story about it.',
});

const result = await run(agent, 'Tell me a story about a cat.', {
stream: true,
});

When streaming is enabled the returned stream implements the AsyncIterable interface. Each yielded event is an object describing what happened within the run. The stream yields one of three event types, each describing a different part of the agent’s execution. Most applications only want the model’s text though, so the stream provides helpers.
Get the text output
Call stream.toTextStream() to obtain a stream of the emitted text. When compatibleWithNodeStreams is true the return value is a regular Node.js Readable. We can pipe it directly into process.stdout or another destination.
Logging out the text as it arrives
import { Agent, run } from '@openai/agents';

const agent = new Agent({
name: 'Storyteller',
instructions:
'You are a storyteller. You will be given a topic and you will tell a story about it.',
});

const result = await run(agent, 'Tell me a story about a cat.', {
stream: true,
});

result
.toTextStream({
compatibleWithNodeStreams: true,
})
.pipe(process.stdout);

The promise stream.completed resolves once the run and all pending callbacks are completed. Always await it if you want to ensure there is no more output.
Listen to all events
You can use a for await loop to inspect each event as it arrives. Useful information includes low level model events, any agent switches and SDK specific run information:
Listening to all events
import { Agent, run } from '@openai/agents';

const agent = new Agent({
name: 'Storyteller',
instructions:
'You are a storyteller. You will be given a topic and you will tell a story about it.',
});

const result = await run(agent, 'Tell me a story about a cat.', {
stream: true,
});

for await (const event of result) {
// these are the raw events from the model
if (event.type === 'raw_model_stream_event') {
console.log(`${event.type} %o`, event.data);
}
// agent updated events
if (event.type === 'agent_updated_stream_event') {
console.log(`${event.type} %s`, event.agent.name);
}
// Agent SDK specific events
if (event.type === 'run_item_stream_event') {
console.log(`${event.type} %o`, event.item);
}
}

See the streamed example for a fully worked script that prints both the plain text stream and the raw event stream.
Event types
The stream yields three different event types:
raw_model_stream_event
type RunRawModelStreamEvent = {
type: 'raw_model_stream_event';
data: ResponseStreamEvent;
};

Example:
{
"type": "raw_model_stream_event",
"data": {
"type": "output_text_delta",
"delta": "Hello"
}
}

run_item_stream_event
type RunItemStreamEvent = {
type: 'run_item_stream_event';
name: RunItemStreamEventName;
item: RunItem;
};

Example handoff payload:
{
"type": "run_item_stream_event",
"name": "handoff_occurred",
"item": {
"type": "handoff_call",
"id": "h1",
"status": "completed",
"name": "transfer_to_refund_agent"
}
}

agent_updated_stream_event
type RunAgentUpdatedStreamEvent = {
type: 'agent_updated_stream_event';
agent: Agent<any, any>;
};

Example:
{
"type": "agent_updated_stream_event",
"agent": {
"name": "Refund Agent"
}
}

Human in the loop while streaming
Streaming is compatible with handoffs that pause execution (for example when a tool requires approval). The interruption field on the stream object exposes the interruptions, and you can continue execution by calling state.approve() or state.reject() for each of them. Executing again with { stream: true } resumes streaming output.
Handling human approval while streaming
import { Agent, run } from '@openai/agents';

const agent = new Agent({
name: 'Storyteller',
instructions:
'You are a storyteller. You will be given a topic and you will tell a story about it.',
});

let stream = await run(
agent,
'What is the weather in San Francisco and Oakland?',
{ stream: true },
);
stream.toTextStream({ compatibleWithNodeStreams: true }).pipe(process.stdout);
await stream.completed;

while (stream.interruptions?.length) {
console.log(
'Human-in-the-loop: approval required for the following tool calls:',
);
const state = stream.state;
for (const interruption of stream.interruptions) {
const approved = confirm(
`Agent ${interruption.agent.name} would like to use the tool ${interruption.rawItem.name} with "${interruption.rawItem.arguments}". Do you approve?`,
);
if (approved) {
state.approve(interruption);
} else {
state.reject(interruption);
}
}

// Resume execution with streaming output
stream = await run(agent, state, { stream: true });
const textStream = stream.toTextStream({ compatibleWithNodeStreams: true });
textStream.pipe(process.stdout);
await stream.completed;
}

A fuller example that interacts with the user is human-in-the-loop-stream.ts.
Tips
Remember to wait for stream.completed before exiting to ensure all output has been flushed.
The initial { stream: true } option only applies to the call where it is provided. If you re-run with a RunState you must specify the option again.
If your application only cares about the textual result prefer toTextStream() to avoid dealing with individual event objects.
With streaming and the event system you can integrate an agent into a chat interface, terminal application or any place where users benefit from incremental updates.

# Sensitive Data in Logs

Configuring the SDK
API keys and clients
By default the SDK reads the OPENAI_API_KEY environment variable when first imported. If setting the variable is not possible you can call setDefaultOpenAIKey() manually.
Set default OpenAI key
import { setDefaultOpenAIKey } from '@openai/agents';

setDefaultOpenAIKey(process.env.OPENAI_API_KEY!); // sk-...

You may also pass your own OpenAI client instance. The SDK will otherwise create one automatically using the default key.
Set default OpenAI client
import { OpenAI } from 'openai';
import { setDefaultOpenAIClient } from '@openai/agents';

const customClient = new OpenAI({ baseURL: '...', apiKey: '...' });
setDefaultOpenAIClient(customClient);

Finally you can switch between the Responses API and the Chat Completions API.
Set OpenAI API
import { setOpenAIAPI } from '@openai/agents';

setOpenAIAPI('chat_completions');

Tracing
Tracing is enabled by default and uses the OpenAI key from the section above.
A separate key may be set via setTracingExportApiKey():
Set tracing export API key
import { setTracingExportApiKey } from '@openai/agents';

setTracingExportApiKey('sk-...');

Tracing can also be disabled entirely:
Disable tracing
import { setTracingDisabled } from '@openai/agents';

setTracingDisabled(true);

If you’d like to learn more about the tracing feature, please check out Tracing guide.
Debug logging
The SDK uses the debug package for debug logging. Set the DEBUG environment variable to openai-agents* to see verbose logs.
Terminal window
export DEBUG=openai-agents*

You can obtain a namespaced logger for your own modules using getLogger(namespace) from @openai/agents.
Get logger
import { getLogger } from '@openai/agents';

const logger = getLogger('my-app');
logger.debug('something happened');

Sensitive data in logs
Certain logs may contain user data. Disable them by setting these environment variables.
To disable logging LLM inputs and outputs:
Terminal window
export OPENAI_AGENTS_DONT_LOG_MODEL_DATA=1

To disable logging tool inputs and outputs:
Terminal window
export OPENAI_AGENTS_DONT_LOG_TOOL_DATA=1
