import type { Meta, StoryObj } from '@storybook/react';
import { ExclamationMark } from './ExclamationMark';

const meta = {
    title: 'Manpu/ExclamationMark',
    component: ExclamationMark,
    parameters: { layout: 'centered' },
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'text', table: { category: 'Appearance' } },
        color: { control: 'color', table: { category: 'Appearance' } },
        mode: { control: 'radio', options: ['2d', '3d'], table: { category: 'Appearance' } },
        symbol: { control: 'radio', options: ['!', '!!', '!?'], table: { category: 'Appearance' } },
        angle: {
            control: { type: 'range', min: -180, max: 180 },
            table: { category: 'Positioning' },
        },
        variant: {
            control: 'radio',
            options: ['static', 'anime'],
            table: { category: 'Animation' },
        },
    },
} satisfies Meta<typeof ExclamationMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { size: 100, symbol: '!' } };
export const DoubleBang: Story = {
    args: { size: 100, symbol: '!!', mode: '3d', variant: 'anime' },
};
export const Interrobang: Story = {
    args: { size: 100, symbol: '!?', mode: '3d', variant: 'anime', color: '#f97316' },
};
