import { useEffect, useId, useRef, useState } from 'react';
import ViewfinderButton from '../ViewfinderButton/ViewfinderButton.jsx';
import { contactForm } from '../../data/content.js';
import { submitContact } from '../../services/contact.js';
import './ContactForm.css';

const EMPTY = { name: '', contact: '', projectType: '', cityDate: '', message: '' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values) {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Informe seu nome completo.';
  }

  const contact = values.contact.trim();
  if (!contact) {
    errors.contact = 'Informe um WhatsApp ou e-mail para retorno.';
  } else if (contact.includes('@')) {
    if (!EMAIL_RE.test(contact)) errors.contact = 'Esse e-mail parece incompleto.';
  } else if (contact.replace(/\D/g, '').length < 10) {
    errors.contact = 'Informe o WhatsApp com DDD (ex.: 34 99999-9999).';
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Conte um pouco sobre o projeto (mínimo 10 caracteres).';
  }

  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [submittedName, setSubmittedName] = useState('');
  const baseId = useId();
  const formRef = useRef(null);
  const successRef = useRef(null);

  const errors = validate(values);
  const showError = (field) => touched[field] && errors[field];
  const ids = (field) => ({ id: `${baseId}-${field}`, errorId: `${baseId}-${field}-error` });

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (status === 'error') setStatus('idle');
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ name: true, contact: true, message: true });

    const firstInvalid = ['name', 'contact', 'message'].find((field) => errors[field]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus('sending');
    try {
      await submitContact({
        nome: values.name.trim(),
        contato: values.contact.trim(),
        tipo: values.projectType || 'Não informado',
        cidadeData: values.cityDate.trim(),
        mensagem: values.message.trim(),
      });
      setSubmittedName(values.name.trim().split(' ')[0]);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setStatus('idle');
  };

  const fieldProps = (field) => {
    const { id, errorId } = ids(field);
    return {
      id,
      name: field,
      value: values[field],
      onChange: handleChange,
      onBlur: handleBlur,
      'aria-invalid': showError(field) ? 'true' : undefined,
      'aria-describedby': showError(field) ? errorId : undefined,
    };
  };

  const errorMessage = (field) =>
    showError(field) ? (
      <span id={ids(field).errorId} className="contact-form__error">
        {errors[field]}
      </span>
    ) : null;

  return (
    <div className={`contact-form${status === 'sent' ? ' is-sent' : ''}`}>
      {/* Confirmação ocupa o mesmo espaço do formulário */}
      <div
        ref={successRef}
        className="contact-form__success"
        role="status"
        tabIndex={-1}
        aria-hidden={status !== 'sent'}
      >
        {status === 'sent' && (
          <>
            <p className="contact-form__success-title">{contactForm.successTitle}</p>
            <p className="contact-form__success-text">
              {submittedName && <span className="contact-form__success-name">{submittedName}, </span>}
              {submittedName
                ? contactForm.successText.charAt(0).toLowerCase() + contactForm.successText.slice(1)
                : contactForm.successText}
            </p>
            <button type="button" className="contact-form__again" onClick={reset}>
              {contactForm.again}
            </button>
          </>
        )}
      </div>

      <form
        ref={formRef}
        className="contact-form__form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={status === 'sending'}
        inert={status === 'sent' ? '' : undefined}
      >
        <div className="contact-form__field m-text" style={{ '--step': '0ms' }}>
          <label htmlFor={ids('name').id} className="contact-form__label">
            Nome completo <span aria-hidden="true">*</span>
          </label>
          <span className="contact-form__control">
            <input {...fieldProps('name')} type="text" autoComplete="name" placeholder="Como posso te chamar?" required />
          </span>
          {errorMessage('name')}
        </div>

        <div className="contact-form__field m-text" style={{ '--step': '70ms' }}>
          <label htmlFor={ids('contact').id} className="contact-form__label">
            WhatsApp ou E-mail <span aria-hidden="true">*</span>
          </label>
          <span className="contact-form__control">
            <input
              {...fieldProps('contact')}
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="(34) 99999-9999 ou e-mail"
              required
            />
          </span>
          {errorMessage('contact')}
        </div>

        <fieldset className="contact-form__field contact-form__field--full contact-form__types m-text" style={{ '--step': '140ms' }}>
          <legend className="contact-form__label">Tipo de projeto</legend>
          <div className="contact-form__chips">
            {contactForm.projectTypes.map((type) => (
              <label key={type} className="contact-form__chip">
                <input
                  type="radio"
                  name="projectType"
                  value={type}
                  checked={values.projectType === type}
                  onChange={handleChange}
                />
                <span>{type}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="contact-form__field contact-form__field--full m-text" style={{ '--step': '210ms' }}>
          <label htmlFor={ids('cityDate').id} className="contact-form__label">
            Cidade / Data estimada <span className="contact-form__optional">(opcional)</span>
          </label>
          <span className="contact-form__control">
            <input {...fieldProps('cityDate')} type="text" placeholder="Patrocínio, março de 2027" />
          </span>
        </div>

        <div className="contact-form__field contact-form__field--full m-text" style={{ '--step': '280ms' }}>
          <label htmlFor={ids('message').id} className="contact-form__label">
            Mensagem <span aria-hidden="true">*</span>
          </label>
          <span className="contact-form__control">
            <textarea {...fieldProps('message')} rows={4} placeholder="Um breve resumo do projeto" required />
          </span>
          {errorMessage('message')}
        </div>

        <div className="contact-form__actions m-text" style={{ '--step': '350ms' }}>
          <ViewfinderButton type="submit" className="contact-form__submit" disabled={status === 'sending'}>
            {status === 'sending' ? contactForm.sending : contactForm.submit}
          </ViewfinderButton>
          {status === 'error' && (
            <p className="contact-form__error contact-form__error--submit" role="alert">
              {contactForm.errorText}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
