import { CommonModule, CurrencyPipe, DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatDataService } from './chat-data.service';
import { Conversation, Message } from './models';

registerLocaleData(localePt);

@Component({
  selector: 'app-root',
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  private readonly chatData = inject(ChatDataService);

  readonly client = this.chatData.client;
  readonly conversations = this.chatData.conversations;
  readonly messages = this.chatData.messages;
  readonly transactions = this.chatData.transactions;
  readonly typingConversationId = this.chatData.typingConversationId;
  readonly notification = this.chatData.notification;

  readonly documentId = signal('');
  readonly documentType = signal<'CPF' | 'CNPJ'>('CNPJ');
  readonly searchTerm = signal('');
  readonly activeConversationId = signal<string | null>('conv-maria');
  readonly draftMessage = signal('');
  readonly priority = signal<'normal' | 'urgent'>('normal');
  readonly loginError = signal('');
  readonly sendError = signal('');
  readonly showHistory = signal(false);

  readonly filteredConversations = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.conversations().filter((conversation) => {
      const haystack = `${conversation.recipientName} ${conversation.lastMessageContent}`.toLowerCase();
      return haystack.includes(term);
    });
  });

  readonly activeConversation = computed(() => {
    const activeId = this.activeConversationId();
    return this.conversations().find((conversation) => conversation.id === activeId) ?? this.conversations()[0] ?? null;
  });

  readonly activeMessages = computed(() => {
    const conversation = this.activeConversation();
    return conversation ? this.messages().filter((message) => message.conversationId === conversation.id) : [];
  });

  constructor() {
    effect(() => {
      const notification = this.notification();
      if (notification) {
        window.setTimeout(() => this.chatData.notification.set(null), 2800);
      }
    });

    window.setInterval(() => {
      if (this.client()) {
        this.chatData.simulateRealtimeMessage();
      }
    }, 24000);
  }

  identify(): void {
    const documentId = this.documentId().trim();
    if (documentId.length < 11) {
      this.loginError.set('Informe um CPF ou CNPJ válido.');
      return;
    }

    this.loginError.set('');
    this.chatData.identify(documentId, this.documentType());
  }

  logout(): void {
    this.chatData.logout();
  }

  selectConversation(conversation: Conversation): void {
    this.activeConversationId.set(conversation.id);
    this.chatData.markConversationRead(conversation.id);
  }

  createConversation(): void {
    const firstConversation = this.conversations()[0];
    if (firstConversation) {
      this.selectConversation(firstConversation);
      this.notification.set('Nova conversa simulada pronta para atendimento');
    }
  }

  sendMessage(): void {
    const conversation = this.activeConversation();
    const content = this.draftMessage().trim();

    if (!conversation || !content) {
      this.sendError.set('Digite uma mensagem antes de enviar.');
      return;
    }

    if ((this.client()?.balance ?? 0) <= 0) {
      this.sendError.set('Saldo indisponível para envio.');
      return;
    }

    this.sendError.set('');
    this.chatData.sendMessage(conversation.id, content, this.priority());
    this.draftMessage.set('');
    this.priority.set('normal');
  }

  handleComposerEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.shiftKey) {
      return;
    }

    keyboardEvent.preventDefault();
    this.sendMessage();
  }

  formatSelectedText(marker: string): void {
    const draft = this.draftMessage();
    this.draftMessage.set(draft ? `${marker}${draft}${marker}` : marker);
  }

  messageStatusLabel(status: Message['status']): string {
    const labels: Record<Message['status'], string> = {
      queued: 'na fila',
      processing: 'processando',
      sent: 'enviada',
      delivered: 'entregue',
      read: 'lida',
      failed: 'erro'
    };

    return labels[status];
  }

  messageStatusIcon(status: Message['status']): string {
    const icons: Record<Message['status'], string> = {
      queued: '...',
      processing: '...',
      sent: '✓',
      delivered: '✓✓',
      read: '✓✓',
      failed: '!'
    };

    return icons[status];
  }

  trackById(_index: number, item: { id: string }): string {
    return item.id;
  }
}
