import { Injectable, signal } from '@angular/core';
import { Client, Conversation, Message, Transaction } from './models';

const clientId = 'client-bcb-01';

const mockClient: Client = {
  id: clientId,
  name: 'Empresa ABC',
  documentId: '12.345.678/0001-90',
  documentType: 'CNPJ',
  planType: 'prepaid',
  balance: 50,
  active: true
};

const now = new Date();

const mockConversations: Conversation[] = [
  {
    id: 'conv-maria',
    recipientId: 'user-maria',
    recipientName: 'Maria Oliveira',
    lastMessageContent: 'O produto X tem integração com API?',
    lastMessageTime: new Date(now.getTime() - 22 * 60 * 1000),
    unreadCount: 1,
    status: 'online'
  },
  {
    id: 'conv-carlos',
    recipientId: 'user-carlos',
    recipientName: 'Carlos Pereira',
    lastMessageContent: 'Poderia me ajudar com a segunda via?',
    lastMessageTime: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    unreadCount: 2,
    status: 'busy'
  },
  {
    id: 'conv-ana',
    recipientId: 'user-ana',
    recipientName: 'Ana Costa',
    lastMessageContent: 'Boa tarde, gostaria de conhecer os planos.',
    lastMessageTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    unreadCount: 0,
    status: 'offline'
  },
  {
    id: 'conv-pedro',
    recipientId: 'user-pedro',
    recipientName: 'Pedro Santos',
    lastMessageContent: 'Obrigado pelo atendimento!',
    lastMessageTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    unreadCount: 0,
    status: 'online'
  }
];

const mockMessages: Message[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-maria',
    content: 'Olá, como vai?',
    sentBy: { id: 'user-maria', type: 'user' },
    timestamp: new Date(now.getTime() - 35 * 60 * 1000),
    priority: 'normal',
    status: 'read'
  },
  {
    id: 'msg-2',
    conversationId: 'conv-maria',
    content: 'Tudo bem! Como posso ajudar?',
    sentBy: { id: clientId, type: 'client' },
    timestamp: new Date(now.getTime() - 33 * 60 * 1000),
    priority: 'normal',
    status: 'read',
    cost: 0.35
  },
  {
    id: 'msg-3',
    conversationId: 'conv-maria',
    content: 'Estou com dúvidas sobre o produto X.',
    sentBy: { id: 'user-maria', type: 'user' },
    timestamp: new Date(now.getTime() - 22 * 60 * 1000),
    priority: 'urgent',
    status: 'delivered'
  },
  {
    id: 'msg-4',
    conversationId: 'conv-carlos',
    content: 'Poderia me ajudar com a segunda via?',
    sentBy: { id: 'user-carlos', type: 'user' },
    timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
    priority: 'normal',
    status: 'delivered'
  },
  {
    id: 'msg-5',
    conversationId: 'conv-ana',
    content: 'Boa tarde, gostaria de conhecer os planos.',
    sentBy: { id: 'user-ana', type: 'user' },
    timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    priority: 'normal',
    status: 'read'
  },
  {
    id: 'msg-6',
    conversationId: 'conv-pedro',
    content: 'Obrigado pelo atendimento!',
    sentBy: { id: 'user-pedro', type: 'user' },
    timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    priority: 'normal',
    status: 'read'
  }
];

@Injectable({ providedIn: 'root' })
export class ChatDataService {
  readonly client = signal<Client | null>(this.restoreClient());
  readonly conversations = signal<Conversation[]>(mockConversations);
  readonly messages = signal<Message[]>(mockMessages);
  readonly transactions = signal<Transaction[]>([
    {
      id: 'tx-1',
      description: 'Envio para Maria Oliveira',
      amount: -0.35,
      timestamp: new Date(now.getTime() - 33 * 60 * 1000),
      type: 'debit'
    },
    {
      id: 'tx-2',
      description: 'Recarga pré-paga',
      amount: 50,
      timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      type: 'credit'
    }
  ]);
  readonly typingConversationId = signal<string | null>(null);
  readonly notification = signal<string | null>(null);

  identify(documentId: string, documentType: 'CPF' | 'CNPJ'): void {
    const normalizedDocument = documentId.trim();
    const client: Client = {
      ...mockClient,
      documentId: normalizedDocument,
      documentType,
      name: documentType === 'CPF' ? 'Cliente BCB' : 'Empresa ABC'
    };

    localStorage.setItem('bcb-client', JSON.stringify(client));
    this.client.set(client);
  }

  logout(): void {
    localStorage.removeItem('bcb-client');
    this.client.set(null);
  }

  markConversationRead(conversationId: string): void {
    this.conversations.update((items) =>
      items.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
      )
    );
  }

  sendMessage(conversationId: string, content: string, priority: 'normal' | 'urgent'): void {
    const client = this.client();
    if (!client) {
      return;
    }

    const cost = priority === 'urgent' ? 0.75 : 0.35;
    const message: Message = {
      id: crypto.randomUUID(),
      conversationId,
      content,
      sentBy: { id: client.id, type: 'client' },
      timestamp: new Date(),
      priority,
      status: 'queued',
      cost
    };

    this.messages.update((items) => [...items, message]);
    this.updateConversationPreview(conversationId, content, 0);
    this.registerTransaction(conversationId, -cost);
    this.client.update((current) =>
      current?.planType === 'prepaid' ? { ...current, balance: Math.max((current.balance ?? 0) - cost, 0) } : current
    );
    this.notification.set('Mensagem enviada para processamento');

    window.setTimeout(() => this.updateMessageStatus(message.id, 'sent'), 600);
    window.setTimeout(() => this.updateMessageStatus(message.id, 'delivered'), 1300);
    window.setTimeout(() => this.simulateReply(conversationId), 2200);
  }

  simulateRealtimeMessage(): void {
    const conversation = this.conversations()[1];
    if (!conversation) {
      return;
    }

    const content = 'Recebi a confirmação, obrigado!';
    const message: Message = {
      id: crypto.randomUUID(),
      conversationId: conversation.id,
      content,
      sentBy: { id: conversation.recipientId, type: 'user' },
      timestamp: new Date(),
      priority: 'normal',
      status: 'delivered'
    };

    this.messages.update((items) => [...items, message]);
    this.updateConversationPreview(conversation.id, content, 1);
    this.notification.set(`Nova mensagem de ${conversation.recipientName}`);
  }

  private restoreClient(): Client | null {
    const stored = localStorage.getItem('bcb-client');
    return stored ? (JSON.parse(stored) as Client) : null;
  }

  private updateMessageStatus(messageId: string, status: Message['status']): void {
    this.messages.update((items) =>
      items.map((message) => (message.id === messageId ? { ...message, status } : message))
    );
  }

  private simulateReply(conversationId: string): void {
    const conversation = this.conversations().find((item) => item.id === conversationId);
    if (!conversation) {
      return;
    }

    this.typingConversationId.set(conversationId);
    window.setTimeout(() => {
      const content = 'Perfeito, vou verificar e retorno em instantes.';
      const reply: Message = {
        id: crypto.randomUUID(),
        conversationId,
        content,
        sentBy: { id: conversation.recipientId, type: 'user' },
        timestamp: new Date(),
        priority: 'normal',
        status: 'delivered'
      };

      this.messages.update((items) => [...items, reply]);
      this.updateConversationPreview(conversationId, content, 1);
      this.typingConversationId.set(null);
      this.notification.set(`${conversation.recipientName} respondeu`);
    }, 1600);
  }

  private updateConversationPreview(conversationId: string, content: string, unreadIncrement: number): void {
    this.conversations.update((items) =>
      items
        .map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                lastMessageContent: content,
                lastMessageTime: new Date(),
                unreadCount: conversation.unreadCount + unreadIncrement
              }
            : conversation
        )
        .sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime())
    );
  }

  private registerTransaction(conversationId: string, amount: number): void {
    const conversation = this.conversations().find((item) => item.id === conversationId);
    this.transactions.update((items) => [
      {
        id: crypto.randomUUID(),
        description: `Envio para ${conversation?.recipientName ?? 'contato'}`,
        amount,
        timestamp: new Date(),
        type: amount < 0 ? 'debit' : 'credit'
      },
      ...items
    ]);
  }
}
