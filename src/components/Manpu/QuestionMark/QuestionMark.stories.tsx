import type { Meta, StoryObj } from '@storybook/react';
import { QuestionMark } from './QuestionMark';

const meta = {
    title: 'Manpu/QuestionMark',
    component: QuestionMark,
    parameters: { layout: 'centered' },
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'text', table: { category: 'Appearance' } },
        color: { control: 'color', table: { category: 'Appearance' } },
        mode: { control: 'radio', options: ['2d', '3d'], table: { category: 'Appearance' } },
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
} satisfies Meta<typeof QuestionMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { size: 100 } };
export const Mode3D: Story = { args: { size: 100, mode: '3d' } };
export const AnimatedTilt: Story = { args: { size: 100, mode: '3d', variant: 'anime' } };
