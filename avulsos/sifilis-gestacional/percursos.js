"use strict";
(() => {
  for (const path of document.querySelectorAll(".pathway")) {
    const forms = Array.from(path.querySelectorAll(".quiz"));
    const done = new Map();
    const panel = path.querySelector(".progress-panel");
    const progress = panel.querySelector("progress");
    const text = panel.querySelector(".progress-text");
    function render() {
      const correct = [...done.values()].filter(Boolean).length;
      progress.value = done.size;
      text.textContent = done.size + " de " + forms.length + " exercícios respondidos. " + correct + " corretos." + (done.size === forms.length ? " Percurso concluído nesta sessão. Você pode revisar as respostas." : "");
    }
    function reset(form) {
      form.reset();
      done.delete(form);
      form.querySelector(".feedback").textContent = "";
      form.querySelector(".retry").hidden = true;
      form.querySelector("button[type=submit]").disabled = false;
      for (const input of form.querySelectorAll("input")) input.disabled = false;
    }
    panel.hidden = false;
    for (const form of forms) {
      form.querySelector("fieldset").disabled = false;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (done.has(form)) return;
        const answer = form.querySelector("input:checked");
        if (!answer) return;
        const correct = answer.value === form.dataset.correct;
        done.set(form, correct);
        const feedback = form.querySelector(".feedback");
        feedback.textContent = (correct ? "Resposta correta. " : "Vamos revisar. ") + form.dataset.explanation;
        for (const input of form.querySelectorAll("input")) input.disabled = true;
        form.querySelector("button[type=submit]").disabled = true;
        form.querySelector(".retry").hidden = false;
        render();
        feedback.focus();
      });
      form.querySelector(".retry").addEventListener("click", () => {
        reset(form);
        render();
        form.querySelector("input").focus();
      });
    }
    panel.querySelector(".reset").addEventListener("click", () => {
      for (const form of forms) reset(form);
      render();
      forms[0].querySelector("input").focus();
    });
    render();
  }
})();