import { EFFECT_IDS, EFFECTS, LOTTERY_WINNER_SHARE } from '@idlerpg/shared'

export type HelpBlock = string | { term: string; text: string }

export type HelpEntry = {
    title: string
    body: HelpBlock[]
}

export const HELP = {
    gathering: {
        title: 'Gathering',
        body: [
            'Build a rotation of actions, then tap Start to repeat it as an idle task.',
            { term: 'Progress', text: 'Must reach the requirement before you can start.' },
            { term: 'Quality', text: 'Raises your odds of rarer resources.' },
            { term: 'Yield', text: 'Each 25% of the target adds ×1 to how many you get, up to ×4.' },
            { term: 'GP', text: "Every action costs Gathering Points. You can't go over your total." },
            'Tap Reset to clear the rotation.',
        ],
    },
    crafting: {
        title: 'Crafting',
        body: [
            'Pick the materials to use, then build a rotation and choose how many to craft.',
            { term: 'Materials', text: 'Higher-rarity materials carry part of their rarity into what you make. The more Quality you reach, the more they count.' },
            { term: 'Progress', text: 'Must reach the requirement before you can start.' },
            { term: 'Quality', text: 'Raises your odds of a rarer result.' },
            { term: 'GP', text: "Every action costs GP. You can't go over your total." },
            { term: 'Craft count', text: 'How many times to repeat the craft. Each craft uses one set of materials.' },
        ],
    },
    rarityOdds: {
        title: 'Rarity odds',
        body: [
            'Your chance of getting each rarity, from common on the left to the rarest on the right. The colour matches the rarity.',
            'Reaching more of the Quality target shifts the odds towards rarer results. In crafting, rarer materials push them up further.',
        ],
    },
    equipment: {
        title: 'Equipment',
        body: [
            'Gear only boosts the skill it belongs to. Tap a slot to equip, swap or remove gear.',
            { term: 'P', text: 'Progress added per action.' },
            { term: 'Q', text: 'Quality added per action.' },
            { term: 'Y', text: 'Yield added per action (gathering only).' },
            { term: 'GP', text: 'Extra points to spend on actions.' },
            'Rings give an effect instead of stats, such as bonus XP or faster cycles. See Global effects for what each one does.',
            'When choosing gear, green numbers show what you gain and red what you lose. You can\'t change gear while a task for that skill is running.',
        ],
    },
    effects: {
        title: 'Global effects',
        body: [
            'Global effects are timed boosts for one skill or for all skills. They add to any effect from your ring.',
            'A new effect starts counting after your next claim. Anything already waiting to be claimed when it started doesn\'t get it.',
            ...EFFECT_IDS.map((id) => ({ term: EFFECTS[id].name, text: EFFECTS[id].description })),
        ],
    },
    activeTask: {
        title: 'Tasks',
        body: [
            'Your task keeps running while the app is closed. Each cycle gives you its results.',
            'Gathering repeats until you stop it. Crafting stops after the craft count.',
            'Results are collected for up to 48 hours away. After that the task ends and you get what it made so far.',
            'Tap Stop to end the task and collect everything it has made.',
        ],
    },
    quests: {
        title: 'Quests',
        body: [
            'Complete each step by gathering or crafting what it asks for. Tap the highlighted step to jump straight to it.',
            'When every step is done, claim the quest for its gold reward.',
        ],
    },
    market: {
        title: 'Market',
        body: [
            'Trade items with other players using orders.',
            { term: 'Buy', text: 'The lowest price someone is selling at.' },
            { term: 'Sell', text: 'The highest price someone is buying at.' },
            'Tap an item to see its orders and price history, and to buy or sell straight away.',
            'Orders last 48 hours. Cancelling returns your items or gold. Your open orders are under My orders.',
        ],
    },
    createOrder: {
        title: 'Creating orders',
        body: [
            { term: 'Sell', text: 'List items from your inventory at a price per item. They leave your inventory until sold or cancelled.' },
            { term: 'Buy', text: 'Offer gold for an item. The gold is held until the order fills or you cancel.' },
            { term: 'Fee', text: "Creating an order costs 10% of its total value. The fee isn't refunded if you cancel." },
            { term: 'Private offer', text: "Enter a player's username to make the order visible only to them. Only they can fill it, and it never fills instantly against other orders. If they delete their account it becomes a public order." },
            'Orders expire after 48 hours.',
        ],
    },
    inventory: {
        title: 'Inventory',
        body: [
            'Everything you gather and craft ends up here.',
            { term: 'Space', text: "Your inventory has limited space. When it's full you can't start new tasks, so sell or trade items to make room." },
            { term: 'Rarity bar', text: 'Shows how much of each rarity you have of that item.' },
            'Tap an item to see its rarities and sell it for gold.',
        ],
    },
    lottery: {
        title: 'Lottery',
        body: [
            'Buy tickets with gold for a share of the weekly prize pool.',
            { term: 'Prize pool', text: 'Every ticket sold adds to the pool, minus a house fee (30%).' },
            { term: 'Winners', text: `${LOTTERY_WINNER_SHARE * 100}% of ticket holders win. More tickets means better odds of placing.` },
            { term: 'Prizes', text: '1st place wins the most, and each place after wins less.' },
            { term: 'Ticket share', text: 'Your tickets as a share of all tickets sold so far.' },
            "There's a limit on how many tickets you can hold in each lottery. Results arrive as a notification after the draw.",
        ],
    },
    leaderboard: {
        title: 'Leaderboard',
        body: [
            'The top 100 players, ranked by total XP across every skill.',
            'If two players have the same XP, the older account ranks higher.',
        ],
    },
} satisfies Record<string, HelpEntry>

export type HelpTopic = keyof typeof HELP
