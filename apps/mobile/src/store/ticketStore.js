import { create } from 'zustand';

export const INITIAL_TICKETS = [
  {
    id: 'TCK-1092',
    subject: 'Assistance with Banarasi Saree Delivery Slot',
    category: 'ORDER_FULFILLMENT',
    orderId: 'BHR-84920',
    status: 'IN_PROGRESS', // 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'
    createdAt: '15 Nov 2026, 05:00 PM',
    updatedAt: '16 Nov 2026, 09:30 AM',
    messages: [
      {
        id: 'msg_1',
        sender: 'USER',
        author: 'Rahul Sharma',
        text: 'Hello, I requested delivery for tomorrow by 2 PM. Please ensure the delivery partner calls before arriving.',
        time: '15 Nov, 05:00 PM',
      },
      {
        id: 'msg_2',
        sender: 'SUPPORT',
        author: 'Pooja (Bharat Patron Care)',
        text: 'Namaste Rahul! We have tagged your order #BHR-84920 for doorstep coordination. Delivery executive Ramesh Verma will call you 30 minutes prior to arrival.',
        time: '16 Nov, 09:30 AM',
      },
    ],
  },
  {
    id: 'TCK-1081',
    subject: 'Verification of GI Tag Certificate',
    category: 'PRODUCT_AUTHENTICITY',
    orderId: 'BHR-72109',
    status: 'RESOLVED',
    createdAt: '10 Nov 2026, 11:15 AM',
    updatedAt: '10 Nov 2026, 02:20 PM',
    messages: [
      {
        id: 'msg_1',
        sender: 'USER',
        author: 'Rahul Sharma',
        text: 'Can you provide the digital copy of the Silk Mark certificate for my previous order?',
        time: '10 Nov, 11:15 AM',
      },
      {
        id: 'msg_2',
        sender: 'SUPPORT',
        author: 'Amit (Artisanal Quality Desk)',
        text: 'The physical certificate was included inside your velvet keepsake preservation box. We have also shared the digital verification copy with your registered email.',
        time: '10 Nov, 02:20 PM',
      },
    ],
  },
];

export const useTicketStore = create((set, get) => ({
  tickets: INITIAL_TICKETS,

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
          author: 'Rahul Sharma',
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
              author: 'Rahul Sharma',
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
}));
