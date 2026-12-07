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
            { term: 'Progress:', text: 'Must reach the requirement before you can start.' },
            { term: 'Quality:', text: 'Raises your odds of rarer resources.' },
            { term: 'Yield:', text: 'Each 25% of the target adds ×1 to how many you get, up to ×4.' },
            { term: 'GP:', text: "Every action costs Gathering Points. You can't go over your total." },
            'Tap Reset to clear the rotation.',
        ],
    },
} satisfies Record<string, HelpEntry>

export type HelpTopic = keyof typeof HELP
