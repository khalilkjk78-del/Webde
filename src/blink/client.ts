import { createClient } from '@blinkdotnew/sdk'


export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID || 'wb-style-shop-6asmxwpx',
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_LmpBBYs8qDT_RkJmb9uSQFKM4n03UEGf',
  auth: { mode: 'headless', authRequired: false },
})
