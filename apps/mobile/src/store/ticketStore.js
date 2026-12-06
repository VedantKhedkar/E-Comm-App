import { create } from 'zustand';

export const useTicketStore = create((set, get) => ({
  tickets: [],

  getTicketById: (id) => {
    return get().tickets.find((t) => t.id === id);
  },

  createTicket: ({ subject, category, orderId, message }) => {
    const newId = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formatted = now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newTicket = {
      id: newId,
      subject,
      category,
      orderId: orderId || 'General Inquiry',
      status: 'OPEN',
      createdAt: formatted,
      updatedAt: 'Just now',
      messages: [
        {
          id: `msg_${Date.now()}`,
          sender: 'USER',
          author: 'Customer',
          text: message,
          time: 'Just now',
        },
      ],
    };

    set({ tickets: [newTicket, ...get().tickets] });
    return newTicket;
  },

  addMessageToTicket: (ticketId, text) => {
    const tickets = get().tickets.map((t) => {
      if (t.id === ticketId) {
        return {
          ...t,
          updatedAt: 'Just now',
          messages: [
            ...t.messages,
            {
              id: `msg_${Date.now()}`,
              sender: 'USER',
              author: 'Customer',
              text,
              time: 'Just now',
            },
          ],
        };
      }
      return t;
    });

    set({ tickets });

    // Auto simulated support reply after 1.5s
    setTimeout(() => {
      set({
        tickets: get().tickets.map((t) => {
          if (t.id === ticketId) {
            return {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `msg_${Date.now() + 1}`,
                  sender: 'SUPPORT',
                  author: 'Bharat Support Team',
                  text: 'Thank you for your response. Our patron support officer is actively reviewing your request.',
                  time: 'Just now',
                },
              ],
            };
          }
          return t;
        }),
      });
    }, 1500);
  },

  clearTickets: () => set({ tickets: [] }),
}));
