/*
 * Every image and video in the Screenpond case study.
 *
 * To fill a slot: put the file in work/screenpond/media/ and write its
 * file name in `src`, for example src: 'opening.mp4'. Leave `src` empty to
 * keep the grey shell. For a video you can also add a still in `poster`.
 *
 * `size` is the best width x height. The shell and the picture both use its
 * shape, so filling a slot never moves the page.
 */

export type ScreenPondMedia = {
  type: 'image' | 'video'
  size: string
  src: string
  poster?: string
  preload?: 'none' | 'metadata' | 'auto'
  shows: string
  alt: string
}

export const SCREEN_POND_MEDIA = {
  'opening': { type: 'video', size: '1440 x 786', src: 'opening.mp4?v=fast12', poster: 'opening-poster.jpg', preload: 'auto', shows: "A walkthrough of Screenpond", alt: "Recording of Screenpond. A search opens library results, a guest selector is tried and saved to a board, the board is edited, and later searches open components and flows" },
  'problem-mobbin': { type: 'video', size: '1440 x 786', src: 'problem-mobbin.mp4?v=airbnb', poster: 'problem-mobbin-poster.jpg', preload: 'auto', shows: "Mobbin", alt: "Recording of Mobbin, showing Airbnb onboarding as a row of screenshots, then a static prototype that steps through the same screens" },
  'problem-21st': { type: 'video', size: '1440 x 900', src: 'problem-21st.mp4', poster: 'problem-21st-poster.jpg', preload: 'auto', shows: "21st.dev", alt: "Recording of 21st.dev, showing a Star Wars toggle switch with a live preview, copy actions and similar references" },
  'solution-find': { type: 'video', size: '1440 x 786', src: 'search-open.mp4', poster: 'search-open-poster.jpg', shows: "The search window", alt: "Recording of search. Typing “select” opens one window with tabs for approaches, components, flows and companies, and results update as you type" },
  'solution-try': { type: 'video', size: '1440 x 786', src: 'try-component.mp4', poster: 'try-component-poster.jpg', shows: "Someone using a component", alt: "Recording of the Stay guest selector in Screenpond. Guest counts are changed, the How it works and Guidance tabs are read, the code is copied, and the component is saved to a board" },
  'solution-explain': { type: 'video', size: '1440 x 786', src: 'explain-board.mp4', poster: 'explain-board-poster.jpg', shows: "Two examples compared on a board", alt: "Recording of a board called Bulk upload redesign. The board is opened from the boards list, sections are added to saved references, and two references are compared side by side in one card" },
  'search-v1': { type: 'video', size: '1440 x 796', src: 'search-v1-shell.mp4', poster: 'search-v1-shell-poster.jpg', shows: "V1 of search", alt: "Recording of the first search version. A problem is typed, four subsections appear, and common approaches open" },
  'search-v2': { type: 'video', size: '1440 x 796', src: 'search-v2.mp4', poster: 'search-v2-poster.jpg', shows: "V2 of search, with separate searches", alt: "Recording of the second search version. The search is set to Problems, a problem is typed, and suggestions appear as they type" },
  'search-open': { type: 'video', size: '1440 x 786', src: 'search-open.mp4', poster: 'search-open-poster.jpg', shows: "Open search with tabs", alt: "Recording of search today. Typing “select” opens one window with tabs for approaches, components, flows and companies, and results update as you type. Searching “select many rows across pages” opens Searchable multi-select, where the example components are tried right on the page" },
  'components-page': { type: 'video', size: '1500 x 770', src: '', poster: '', shows: "Scrolling the components page", alt: "Recording of the components page, scrolling from a large playing component to problems and a shelf of components" },
  'flow-card-skim': { type: 'video', size: '860 x 800', src: '', poster: '', shows: "Skimming a flow by moving the mouse", alt: "Recording of a flow card. Its screens change as the mouse moves across" },
  'save-menu': { type: 'video', size: '900 x 838', src: '', poster: '', shows: "Saving to a board", alt: "Recording of the save menu. A flow is added to a board and a message confirms it" },
  'profile-photo-1': { type: 'image', size: '1162 x 698', src: '', shows: "Step 1: Open profile", alt: "Step 1: Open profile" },
  'profile-photo-2': { type: 'image', size: '1162 x 698', src: '', shows: "Step 2: Select an image", alt: "Step 2: Select an image" },
  'profile-photo-3': { type: 'image', size: '1162 x 698', src: '', shows: "Step 3: Crop", alt: "A real profile screen where only the crop window is highlighted" },
  'profile-photo-4': { type: 'image', size: '1162 x 698', src: '', shows: "Step 4: Preview", alt: "Step 4: Preview" },
  'profile-photo-5': { type: 'image', size: '1162 x 698', src: '', shows: "Step 5: Save", alt: "Step 5: Save" },
  'flow-journey-map': { type: 'image', size: '1900 x 1068', src: '', shows: "The full journey map on a board", alt: "A journey map for changing a profile photo, with five steps on top and five detours below" },
  'boards-step-save': { type: 'video', size: '1440 x 786', src: 'boards-step-save.mp4', poster: 'boards-step-save-poster.jpg', shows: "Save references to a board", alt: "Recording of Stay guest selector being saved to a board. Save opens a list of boards, a board is checked, and a message confirms the save" },
  'boards-step-organize': { type: 'video', size: '1440 x 786', src: 'explain-board.mp4', poster: 'explain-board-poster.jpg', shows: "Organize references", alt: "Recording of a board called Bulk upload redesign. The board is opened from the boards list, sections are added to saved references, and two references are compared side by side in one card" },
  'boards-step-compare': { type: 'video', size: '1440 x 786', src: 'compare.mp4', poster: 'compare-poster.jpg', shows: "Compare references", alt: "Recording of a board called Bulk upload redesign. Issue label picker and Message selection are selected, Compare is clicked, and one card compares them side by side" },
  'boards-1-canvas': { type: 'video', size: '1440 x 796', src: 'boards-1-canvas.mp4?v=trim4', poster: 'boards-1-canvas-poster.jpg', shows: "An open canvas", alt: "Recording of an early board called Bulk upload redesign. Examples, notes and research cards sit on an open dotted canvas and are moved, zoomed and edited in place" },
  'boards-2-actions': { type: 'video', size: '1440 x 786', src: 'boards-2-actions.mp4', poster: 'boards-2-actions-poster.jpg', shows: "A floating action bar", alt: "Recording of a board. A component is selected, and Add section, Add state and Find similar sit in a floating bar at the bottom of the canvas" },
  'boards-3-current': { type: 'video', size: '1440 x 786', src: 'explain-board.mp4', poster: 'explain-board-poster.jpg', shows: "Boards today", alt: "Recording of a board called Bulk upload redesign. The board is opened from the boards list, sections are added to saved references, and two references are compared side by side in one card" },
  'boards-4-future': { type: 'video', size: '1440 x 786', src: 'find-similar.mp4', poster: 'find-similar-poster.jpg', shows: "Find similar", alt: "Recording of a board called Export Table Inspo. Priority picker is selected, Find similar opens a panel of similar references from the library, and one is added to the board" },
  'limit-copy': { type: 'video', size: '1440 x 786', src: 'limit-copy.mp4', poster: 'limit-copy-poster.jpg', shows: "Pro paywall", alt: "Recording of a Screenpond component. Copy code, How it works, and Guidance are locked behind Pro" },
  'limit-set': { type: 'video', size: '1440 x 786', src: 'limit-set.mp4', poster: 'limit-set-poster.jpg', shows: "A short list of companies", alt: "Recording of the Companies page. A short list of companies is shown, with more companies behind Explore more" },
  'limit-bots': { type: 'video', size: '1440 x 786', src: 'aws-bot.mp4', poster: 'aws-bot-poster.jpg', shows: "AWS bot protection", alt: "Animated AWS logo" },
  'limit-flows': { type: 'video', size: '1440 x 786', src: 'limit-flows.mp4?v=trim2', poster: 'limit-flows-poster.jpg', shows: "Unlock Pattern", alt: "Recording of search results. After a few rows of references the rest blur behind “Access all 1,000+ components and flows”, and Unlock full access opens the plans" },
  'muse-create-pin': { type: 'video', size: '1440 x 812', src: 'muse-create-pin.mp4', poster: 'muse-create-pin-poster.jpg', preload: 'auto', shows: "A Pinterest Create a pin flow in Muse", alt: "Recording of Muse adding a Pinterest Create a pin flow. Screens sit on the canvas, SideNav is placed and tested on a screen, and trigger points connect the steps" },
  'muse-1-generated': { type: 'video', size: '1440 x 810', src: 'muse-1-generated.mp4?v=fast15', poster: 'muse-1-generated-poster.jpg', shows: "Capturing a Figma dropdown", alt: "Recording of the first Muse tool on a Figma page. A component is named, a div is selected and captured, and keyboard shortcuts grab states such as hover" },
  'muse-2-one-part': { type: 'video', size: '1440 x 810', src: 'muse-2-one-part.mp4', poster: 'muse-2-one-part-poster.jpg', shows: "Capturing Notifications on YouTube", alt: "Recording of the second Muse tool on YouTube. A related element is included with the component, and the toolbar offers adding a variant" },
  'muse-3-chat': { type: 'video', size: '1440 x 810', src: 'muse-3-chat.mp4', poster: 'muse-3-chat-poster.jpg', shows: "Talking to AI and mapping a flow", alt: "Recording of the latest Muse tool. A conversation with AI sits beside a canvas, the flow is mapped as connected screens, components are created with the flow, and a screen is previewed in the browser" },
  'home-headline': { type: 'video', size: '800 x 436', src: 'home-headline.mp4', poster: 'home-headline-poster.jpg', shows: "The Copy button in the headline", alt: "Recording of the Screenpond homepage. The headline reads “UI from products you trust. Copy the code.” Pressing Copy turns the button green and says Copied, and product logos pop out around the headline while example searches are typed into the search bar" },
  'pro-frog': { type: 'video', size: '800 x 436', src: 'pro-frog.mp4', poster: 'pro-frog-poster.jpg', shows: "A frog hopping out of the Pro button", alt: "Recording of the Screenpond header. Hovering the Pro button makes the frog inside it hop up and peek out" },
  'gingerbread': { type: 'video', size: '800 x 436', src: 'gingerbread.mp4', poster: 'gingerbread-poster.jpg', shows: "The logo turning into a gingerbread man", alt: "Recording of the Screenpond homepage. Clicking the logo turns it into a gingerbread man and snowflakes drift down the page, then the logo turns back" },
  'lily-pads': { type: 'video', size: '800 x 436', src: 'lily-pads.mp4', poster: 'lily-pads-poster.jpg', shows: "Lily pads on a selection", alt: "Recording of a Screenpond board. Selecting a card outlines it in green with a small lily pad on each corner, the selection moves between cards, and a frog sits on one corner" },
  'mobile-shorts': { type: 'video', size: '1920 x 1080', src: 'mobile-shorts.mp4', poster: 'mobile-shorts-poster.jpg', shows: "A mobile example with haptics", alt: "Recording of a mobile example in Screenpond, a YouTube Shorts player. Next to its summary and code, the phone plays videos, and each like, swipe to the next video and comment shows the light haptic it uses" },
  'mcp': { type: 'video', size: '1920 x 1080', src: 'mcp.mp4', poster: 'mcp-poster.jpg', preload: 'auto', shows: "Screenpond MCP", alt: "Recording of Screenpond MCP. A settings-page request is sent, Screenpond is used, and three interactive save patterns from Discord, Shopify, and Vercel are shown" },
} satisfies Record<string, ScreenPondMedia>

export type ScreenPondSlot = keyof typeof SCREEN_POND_MEDIA

/** Folder that holds the case study's own media files. */
export const SCREEN_POND_MEDIA_FOLDER = 'media/'

export function screenPondMediaUrl(src: string | undefined) {
  if (!src) return ''
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/')) return src
  return `${SCREEN_POND_MEDIA_FOLDER}${src}`
}
