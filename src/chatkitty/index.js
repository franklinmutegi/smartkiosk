import ChatKitty from '@chatkitty/core';

export const chatkitty = ChatKitty.getInstance('40fdbea5-69bf-4d0d-bd3d-2b9428b3816d');

export function channelDisplayName(channel) {
    if (channel.type === 'DIRECT') {
      return channel.members.map((member) => member.displayName).join(', ');
    } else {
      return channel.name;
    }
  }