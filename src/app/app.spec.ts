import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app';
import { ChatDataService } from './chat-data.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [AppComponent]
    }).compileComponents();
  });

  it('renders login screen when there is no identified client', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Big Chat Brasil');
    expect(compiled.querySelector('input')?.getAttribute('placeholder')).toBe('Digite o documento');
  });

  it('identifies a client and shows the conversation list', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;

    component.documentId.set('12.345.678/0001-90');
    component.documentType.set('CNPJ');
    component.identify();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Empresa ABC');
    expect(compiled.textContent).toContain('Maria Oliveira');
    expect(compiled.textContent).toContain('Saldo disponível');
  });

  it('adds an outgoing message and debits balance', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    const service = TestBed.inject(ChatDataService);

    component.documentId.set('12345678901');
    component.documentType.set('CPF');
    component.identify();

    const initialBalance = service.client()?.balance ?? 0;
    component.draftMessage.set('Mensagem de teste');
    component.sendMessage();

    expect(service.messages().some((message) => message.content === 'Mensagem de teste')).toBeTrue();
    expect(service.client()?.balance).toBeLessThan(initialBalance);
  });
});
