import { fetchJson } from '../../../core/scripts/fetch-json.js';
import { CustomSelect } from '../../../shared/components/custom-select/custom-select.js';
import { DatePicker } from '../../../shared/components/date-picker/date-picker.js';
import { ImageUpload } from '../../../shared/components/image-upload/image-upload.js';
import { createFolio, mountReceipt, renderReceipt } from '../receipt/receipt.js';

const REPORTER_URL = new URL('../data/reporter.json', import.meta.url);
const ERROR_LABEL = 'Hay un campo sin rellenar';
const READY_LABEL = 'Haz clic para continuar';

function toOptions(items) {
  return items.map(({ id, value, label, swatch }) => ({ value: value ?? id, label, swatch }));
}

const FIELD_FACTORIES = {
  images(form, { name }, notify) {
    const control = new ImageUpload(form.querySelector(`[data-control="${name}"]`), { name, onChange: notify });

    return {
      isValid: () => control.files.length > 0,
      focus: () => control.focus(),
      reset: () => control.reset(),
    };
  },

  text(form, { name }, notify) {
    const control = form.elements[name];
    control.addEventListener('input', notify);

    return {
      isValid: () => control.value.trim().length > 0,
      focus: () => control.focus(),
      reset: () => {
        control.value = '';
      },
      read: () => control.value.trim(),
    };
  },

  select(form, { name, placeholder, options, variant }, notify) {
    const control = new CustomSelect(form.querySelector(`[data-control="${name}"]`), {
      name,
      placeholder,
      variant,
      labelledBy: `field-${name}-label`,
      options: toOptions(options),
      onChange: notify,
    });

    return {
      isValid: () => Boolean(control.value),
      focus: () => control.focus(),
      reset: () => control.reset(),
    };
  },

  date(form, { name, placeholder }, notify) {
    const control = new DatePicker(form.querySelector(`[data-control="${name}"]`), {
      name,
      placeholder,
      labelledBy: `field-${name}-label`,
      onChange: notify,
    });

    return {
      isValid: () => Boolean(control.value),
      focus: () => control.focus(),
      reset: () => control.reset(),
    };
  },
};

export async function initFormFlow(root, { fields: fieldConfigs, detailField }) {
  const form = root.querySelector('[data-report-form]');
  const formView = root.querySelector('[data-form-view]');
  const successView = root.querySelector('[data-success-view]');
  const submitButton = form.querySelector('[data-submit]');
  const submitLabel = form.querySelector('[data-submit-label]');
  const status = form.querySelector('[data-form-status]');
  const idleLabel = submitLabel.textContent;

  const [reporter] = await Promise.all([fetchJson(REPORTER_URL), mountReceipt(successView)]);
  const resetButton = successView.querySelector('[data-form-reset]');

  let isValidating = false;
  let isConfirming = false;
  const fields = {};

  const setFieldState = (name, isValid) => {
    const field = form.querySelector(`[data-field="${name}"]`);
    field.classList.toggle('is-valid', isValid);
    field.classList.toggle('is-invalid', !isValid);
    field.querySelectorAll('input:not([type="hidden"]), textarea, .form-control').forEach((control) => {
      control.setAttribute('aria-invalid', String(!isValid));
    });
  };

  const clearFieldStates = () => {
    form.querySelectorAll('[data-field]').forEach((field) => field.classList.remove('is-valid', 'is-invalid'));
    form.querySelectorAll('[aria-invalid]').forEach((control) => control.removeAttribute('aria-invalid'));
  };

  const setSubmitState = (state) => {
    submitButton.classList.toggle('is-error', state === 'error');
    submitButton.classList.toggle('is-ready', state === 'ready');
    submitLabel.textContent = { error: ERROR_LABEL, ready: READY_LABEL }[state] ?? idleLabel;
  };

  const getMissing = () => Object.keys(fields).filter((name) => !fields[name].isValid());

  const announce = (missing) => {
    status.textContent = missing.length
      ? `Faltan ${missing.length} ${missing.length === 1 ? 'campo' : 'campos'} por completar.`
      : 'Todos los campos están completos. Presiona el botón para continuar.';
  };

  const handleFieldChange = (name) => {
    if (!isValidating) return;

    setFieldState(name, fields[name].isValid());
    const missing = getMissing();
    isConfirming = missing.length === 0;
    setSubmitState(isConfirming ? 'ready' : 'error');
    announce(missing);
  };

  fieldConfigs.forEach((config) => {
    fields[config.name] = FIELD_FACTORIES[config.type](form, config, () => handleFieldChange(config.name));
  });

  const showSuccess = () => {
    renderReceipt(successView, {
      folio: createFolio(),
      submittedAt: new Date(),
      reporter,
      detail: fields[detailField].read(),
    });

    formView.hidden = true;
    successView.hidden = false;
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    successView.querySelector('[data-success-focus]').focus({ preventScroll: true });
  };

  const resetForm = () => {
    Object.values(fields).forEach((field) => field.reset());
    clearFieldStates();
    isValidating = false;
    isConfirming = false;
    setSubmitState('idle');
    status.textContent = '';
    successView.hidden = true;
    formView.hidden = false;
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    fields[detailField].focus();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (isConfirming) {
      showSuccess();
      return;
    }

    isValidating = true;
    const missing = getMissing();
    Object.keys(fields).forEach((name) => setFieldState(name, !missing.includes(name)));
    announce(missing);

    if (missing.length) {
      setSubmitState('error');
      fields[missing[0]].focus();
      return;
    }

    isConfirming = true;
    setSubmitState('ready');
  });

  resetButton.addEventListener('click', resetForm);
}
