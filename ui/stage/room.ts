export type Room = { name: 'side' | 'dock', top: number, side: number, bottom: number }

export const rooms: Record<Room['name'], Room> = {
  side: { name: 'side', top: 88, side: 440, bottom: 0 },
  dock: { name: 'dock', top: 0, side: 0, bottom: 124 },
}

export const goalOf = (room: Room, h: number) => room.bottom ? [64, h - room.bottom / 2] : [64, 86]

export const middleOf = (room: Room, w: number, h: number) => [Math.floor((w - room.side) / 2), room.top + Math.floor((h - room.top - room.bottom) / 2)]
