import type { Meta, StoryObj } from '@storybook/react';
import { MusicNoteMark } from './MusicNoteMark';

const meta = {
    title: 'Manpu/MusicNoteMark',
    component: MusicNoteMark,
    parameters: { layout: 'centered' },
    tags: ['autodocs'],
} satisfies Meta<typeof MusicNoteMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { size: 100, mode: '2d' } };
export const Mode3D: Story = { args: { size: 100, mode: '3d' } };
export const Animated: Story = { args: { size: 100, mode: '3d', variant: 'anime' } };
