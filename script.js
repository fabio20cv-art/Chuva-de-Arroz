// ===========================================
//       CONFIGURAÇÃO WHATSAPP (IMPORTANTE!)
// ===========================================
// Substitua pelo seu número de WhatsApp com código do país e DDD
// Exemplo: 5511999998888 (para São Paulo, Brasil)
const seuNumeroWhatsApp = "5511942179513";

document.addEventListener("DOMContentLoaded", () => {
   // ===========================================
   //               MENU HAMBÚRGUER
   // ===========================================
   const menuHamburguer = document.querySelector(".menu-hamburguer");
   const navPrincipal = document.querySelector(".nav-principal ul");

   if (menuHamburguer && navPrincipal) {
      menuHamburguer.addEventListener("click", () => {
         navPrincipal.classList.toggle("active");
         const isExpanded = navPrincipal.classList.contains("active");
         menuHamburguer.setAttribute("aria-expanded", isExpanded);
      });
   }

   // ===========================================
   //       ANIMAÇÃO DE FADE-IN NO SCROLL
   // ===========================================
   const animatedSections = document.querySelectorAll(".animated-section");

   if (animatedSections.length > 0) {
      const observer = new IntersectionObserver(
         (entries) => {
            entries.forEach((entry) => {
               if (entry.isIntersecting) {
                  entry.target.classList.add("visible");
                  // Opcional: parar de observar depois que a animação ocorrer
                  // observer.unobserve(entry.target);
               }
            });
         },
         {
            threshold: 0.1, // Ativa quando 10% da seção está visível
         }
      );

      animatedSections.forEach((section) => {
         observer.observe(section);
      });
   }

   // ===========================================
   //       LÓGICA DO LIGHTBOX (GALERIA) - (NOVO)
   // ===========================================

   // Seleciona os elementos do modal
   const lightboxModal = document.getElementById("lightbox-modal");
   const lightboxImage = document.getElementById("lightbox-image");
   const lightboxClose = document.querySelector(".lightbox-close");

   // Gerenciamento da galeria
   const galeriaGrid = document.getElementById("galeria-grid");

   // Gera miniaturas dinamicamente (em vez de document.write) e usa delegação de eventos
   if (galeriaGrid) {
      const total = parseInt(galeriaGrid.dataset.total, 10) || 23;

      // Carrega metadados da galeria (se disponível) e mapeia por nome de arquivo
      (async () => {
         let metadata = [];
         try {
            const resp = await fetch("data/galeria.json");
            if (resp.ok) {
               metadata = await resp.json();
            } else {
               console.warn(
                  "Não foi possível carregar data/galeria.json; usando legendas padrão."
               );
            }
         } catch (err) {
            console.warn("Erro ao carregar metadados da galeria:", err);
         }

         const metaMap = {};
         metadata.forEach((m) => {
            if (m && m.file) metaMap[m.file] = m;
         });

         for (let i = 1; i <= total; i++) {
            const item = document.createElement("div");
            item.className = "galeria-item";

            const img = document.createElement("img");
            const filename = `galeria${i}.jpeg`;
            img.src = `img/${filename}`;
            img.alt = `Foto de evento ${i}`;
            img.className = "galeria-thumbnail";
            img.loading = "lazy";

            // Índice e metadados (quando presentes)
            img.dataset.index = (i - 1).toString();
            const meta = metaMap[filename];
            img.dataset.caption =
               meta && meta.caption ? meta.caption : `Foto de evento ${i}`;
            if (meta && meta.date) img.dataset.date = meta.date;
            if (meta && meta.location) img.dataset.location = meta.location;
            img.dataset.fullCaption = [
               img.dataset.caption,
               img.dataset.date,
               img.dataset.location,
            ]
               .filter(Boolean)
               .join(" — ");

            item.appendChild(img);
            galeriaGrid.appendChild(item);
         }
      })();
   }

   const lightboxCaption = document.getElementById("lightbox-caption");
   const lightboxCounter = document.getElementById("lightbox-counter");

   let lastFocusedElement = null;

   const updateCaptionAndCounter = (idx) => {
      const thumbs = Array.from(
         document.querySelectorAll(".galeria-thumbnail")
      );
      const totalThumbs = thumbs.length;
      if (lightboxCaption) {
         const t = thumbs[idx];
         const parts = [];
         if (t) {
            if (t.dataset.caption) parts.push(t.dataset.caption);
            if (t.dataset.date) parts.push(t.dataset.date);
            if (t.dataset.location) parts.push(t.dataset.location);
         }
         const full = parts.length ? parts.join(" — ") : t ? t.alt : "";
         lightboxCaption.textContent = full;
      }
      if (lightboxCounter) {
         lightboxCounter.textContent = `${idx + 1} / ${totalThumbs}`;
      }
   };

   // Função para abrir modal com a src e alt fornecidas
   const openModalWith = (src, alt, idx) => {
      if (!lightboxModal || !lightboxImage) return;
      lastFocusedElement = document.activeElement;
      lightboxImage.src = src;
      lightboxImage.alt = alt || "";
      if (typeof idx === "number") lightboxImage.dataset.index = idx.toString();
      lightboxModal.classList.add("active");
      lightboxModal.setAttribute("aria-hidden", "false");

      // Atualiza legenda e contador
      if (typeof idx === "number") updateCaptionAndCounter(idx);

      // Foco no botão fechar para acessibilidade
      const closeBtn = document.querySelector(".lightbox-close");
      if (closeBtn) closeBtn.focus();

      lightboxImage.setAttribute("tabindex", "-1");
      // Adiciona handlers de swipe quando o modal abre
      addSwipeHandlers();
   };

   const closeModal = () => {
      if (!lightboxModal) return;
      lightboxModal.classList.remove("active");
      lightboxModal.setAttribute("aria-hidden", "true");
      lightboxImage.removeAttribute("tabindex");
      lightboxImage.src = "";
      if (lightboxCaption) lightboxCaption.textContent = "";
      if (lightboxCounter) lightboxCounter.textContent = "";
      // Remove handlers de swipe quando fecha
      removeSwipeHandlers();
      if (
         lastFocusedElement &&
         typeof lastFocusedElement.focus === "function"
      ) {
         lastFocusedElement.focus();
      }
   };

   // Delegação: um único listener para todas as miniaturas
   if (lightboxModal && galeriaGrid) {
      galeriaGrid.addEventListener("click", (e) => {
         const img = e.target.closest(".galeria-thumbnail");
         if (!img) return;
         const idx =
            typeof img.dataset.index !== "undefined"
               ? parseInt(img.dataset.index, 10)
               : undefined;
         openModalWith(img.src, img.alt, idx);
      });

      const prevButton = document.querySelector(".lightbox-prev");
      const nextButton = document.querySelector(".lightbox-next");

      // Fecha ao clicar no "X"
      if (lightboxClose) {
         lightboxClose.addEventListener("click", closeModal);
      }

      // Fecha ao clicar fora da imagem (no modal)
      lightboxModal.addEventListener("click", (e) => {
         if (e.target === lightboxModal) {
            closeModal();
         }
      });

      // Funções de navegação reutilizáveis
      const getThumbnails = () =>
         Array.from(document.querySelectorAll(".galeria-thumbnail"));

      const navigateNext = () => {
         const thumbs = getThumbnails();
         if (thumbs.length === 0) return;
         const currentIndex = parseInt(lightboxImage.dataset.index || "0", 10);
         const nextIndex = (currentIndex + 1) % thumbs.length;
         const next = document.querySelector(
            `.galeria-thumbnail[data-index="${nextIndex}"]`
         );
         if (next) openModalWith(next.src, next.alt, nextIndex);
      };

      const navigatePrev = () => {
         const thumbs = getThumbnails();
         if (thumbs.length === 0) return;
         const currentIndex = parseInt(lightboxImage.dataset.index || "0", 10);
         const prevIndex = (currentIndex - 1 + thumbs.length) % thumbs.length;
         const prev = document.querySelector(
            `.galeria-thumbnail[data-index="${prevIndex}"]`
         );
         if (prev) openModalWith(prev.src, prev.alt, prevIndex);
      };

      // Botões visíveis de navegação
      if (prevButton)
         prevButton.addEventListener("click", (e) => {
            e.stopPropagation();
            navigatePrev();
         });
      if (nextButton)
         nextButton.addEventListener("click", (e) => {
            e.stopPropagation();
            navigateNext();
         });

      // Suporte ao teclado: ESC para fechar, ←/→ para navegar
      document.addEventListener("keydown", (e) => {
         if (!lightboxModal.classList.contains("active")) return;

         if (e.key === "Escape") {
            closeModal();
            return;
         }

         if (e.key === "ArrowRight") {
            navigateNext();
         } else if (e.key === "ArrowLeft") {
            navigatePrev();
         }
      });

      // ===== Swipe / Touch / Pointer support =====
      let swipeState = { active: false, startX: 0, startY: 0, currentX: 0 };

      const onPointerDown = (e) => {
         swipeState.active = true;
         swipeState.startX =
            e.clientX !== undefined
               ? e.clientX
               : e.touches && e.touches[0].clientX;
         swipeState.startY =
            e.clientY !== undefined
               ? e.clientY
               : e.touches && e.touches[0].clientY;
         swipeState.currentX = 0;
         if (lightboxImage) {
            lightboxImage.style.transition = "none";
         }
      };

      const onPointerMove = (e) => {
         if (!swipeState.active) return;
         const clientX =
            e.clientX !== undefined
               ? e.clientX
               : e.touches && e.touches[0].clientX;
         const clientY =
            e.clientY !== undefined
               ? e.clientY
               : e.touches && e.touches[0].clientY;
         const dx = clientX - swipeState.startX;
         const dy = clientY - swipeState.startY;
         swipeState.currentX = dx;

         // Somente considera movimento horizontal (para não conflitar com scroll vertical)
         if (Math.abs(dx) > Math.abs(dy)) {
            e.preventDefault();
            if (lightboxImage) {
               lightboxImage.style.transform = `translateX(${dx}px) rotate(${
                  dx / 200
               }deg)`;
            }
         }
      };

      const onPointerUp = () => {
         if (!swipeState.active) return;
         swipeState.active = false;
         const dx = swipeState.currentX;
         const threshold = 80; // px
         if (lightboxImage) {
            lightboxImage.style.transition = "transform 0.3s ease";
         }

         if (dx <= -threshold) {
            if (lightboxImage)
               lightboxImage.style.transform = "translateX(-100%)";
            setTimeout(() => navigateNext(), 200);
         } else if (dx >= threshold) {
            if (lightboxImage)
               lightboxImage.style.transform = "translateX(100%)";
            setTimeout(() => navigatePrev(), 200);
         } else {
            if (lightboxImage) lightboxImage.style.transform = "";
         }
      };

      const addSwipeHandlers = () => {
         if (!lightboxImage) return;
         // Pointer events
         lightboxImage.addEventListener("pointerdown", onPointerDown);
         window.addEventListener("pointermove", onPointerMove, {
            passive: false,
         });
         window.addEventListener("pointerup", onPointerUp);

         // Fallback para touch
         lightboxImage.addEventListener("touchstart", onPointerDown, {
            passive: true,
         });
         window.addEventListener("touchmove", onPointerMove, {
            passive: false,
         });
         window.addEventListener("touchend", onPointerUp);
      };

      const removeSwipeHandlers = () => {
         if (!lightboxImage) return;
         lightboxImage.removeEventListener("pointerdown", onPointerDown);
         window.removeEventListener("pointermove", onPointerMove, {
            passive: false,
         });
         window.removeEventListener("pointerup", onPointerUp);

         lightboxImage.removeEventListener("touchstart", onPointerDown);
         window.removeEventListener("touchmove", onPointerMove, {
            passive: false,
         });
         window.removeEventListener("touchend", onPointerUp);

         lightboxImage.style.transform = "";
         lightboxImage.style.transition = "";
         swipeState = { active: false, startX: 0, startY: 0, currentX: 0 };
      };
   }

   // ===========================================
   //   VALIDAÇÃO E ENVIO (FORMspree + WhatsApp) - (NOVO)
   // ===========================================
   const contactForm = document.getElementById("contactForm");
   const successMessageDiv = document.getElementById("form-success-message");

   if (contactForm && successMessageDiv) {
      // Funções de ajuda para feedback visual
      const showError = (field, message) => {
         const errorSpan = document.getElementById(`${field.id}-error`);
         if (errorSpan) {
            errorSpan.textContent = message;
            field.classList.add("invalid");
         }
      };

      const clearError = (field) => {
         const errorSpan = document.getElementById(`${field.id}-error`);
         if (errorSpan) {
            errorSpan.textContent = "";
            field.classList.remove("invalid");
         }
      };

      const validateField = (field) => {
         if (field.value.trim() === "") {
            showError(field, "Este campo é obrigatório.");
            return false;
         }
         if (
            field.type === "email" &&
            !field.value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
         ) {
            showError(field, "Por favor, insira um e-mail válido.");
            return false;
         }
         if (
            field.type === "tel" &&
            field.value.replace(/\D/g, "").length < 10
         ) {
            showError(field, "Telefone inválido. Inclua o DDD.");
            return false;
         }
         clearError(field);
         return true;
      };

      // Validação final ao tentar enviar o formulário
      contactForm.addEventListener("submit", async (event) => {
         event.preventDefault(); // Previne o envio padrão do formulário

         const fieldsToValidate = ["nome", "email", "telefone", "tipo_evento"];
         let allFieldsValid = true;

         fieldsToValidate.forEach((id) => {
            const field = document.getElementById(id);
            if (field && !validateField(field)) {
               allFieldsValid = false;
            }
         });

         if (!allFieldsValid) {
            alert("Por favor, corrija os erros no formulário.");
            return; // Para a execução se houver erros
         }

         // Se for válido, continua para o envio
         const formData = new FormData(contactForm);

         try {
            // 1. Envia o E-mail via Formspree
            const response = await fetch(contactForm.action, {
               method: "POST",
               body: formData,
               headers: {
                  Accept: "application/json",
               },
            });

            if (response.ok) {
               // 2. Prepara a mensagem do WhatsApp
               const nome = formData.get("nome");
               const tipo_evento = formData.get("tipo_evento");
               const data_evento = formData.get("data_evento");
               const telefone = formData.get("telefone");

               let whatsMsg = `Olá! Gostaria de um orçamento.\n`;
               whatsMsg += `Nome: ${nome}\n`;
               whatsMsg += `Evento: ${tipo_evento}\n`;
               if (data_evento) whatsMsg += `Data: ${data_evento}\n`;
               whatsMsg += `Telefone: ${telefone}`;

               const whatsURL = `https://wa.me/${seuNumeroWhatsApp}?text=${encodeURIComponent(
                  whatsMsg
               )}`;

               // 3. Mostra a mensagem de sucesso e o botão do WhatsApp
               contactForm.style.display = "none"; // Esconde o formulário
               successMessageDiv.style.display = "block"; // Mostra a div de sucesso
               document.getElementById("whatsapp-link").href = whatsURL; // Configura o link do botão
            } else {
               // Se o Formspree der erro
               throw new Error("Erro ao enviar o formulário.");
            }
         } catch (error) {
            console.error(error);
            alert(
               "Houve um erro ao enviar sua solicitação. Por favor, tente novamente mais tarde ou entre em contato direto."
            );
         }
      });
   }
}); // Fim do DOMContentLoaded
