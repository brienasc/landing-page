// Carrossel de Imagens
class Carrossel {
    constructor(elemento) {
        this.carrossel = elemento;
        this.imagens = elemento.querySelectorAll('.carrossel-imagem');
        this.indicadores = elemento.querySelectorAll('.indicador');
        this.btnPrev = elemento.querySelector('.carrossel-prev');
        this.btnNext = elemento.querySelector('.carrossel-next');
        this.slideAtual = 0;
        this.autoplayInterval = null;
        this.modalAtivo = false;
        this.slideModalAtual = 0;
        
        this.init();
        this.criarModal();
    }
    
    init() {
        // Event listeners para botões
        this.btnPrev.addEventListener('click', () => this.slideAnterior());
        this.btnNext.addEventListener('click', () => this.slideProximo());
        
        // Event listeners para indicadores
        this.indicadores.forEach((indicador, index) => {
            indicador.addEventListener('click', () => this.irParaSlide(index));
        });
        
        // Event listeners para imagens (modal)
        this.imagens.forEach((imagem, index) => {
            imagem.addEventListener('click', () => this.abrirModal(index));
        });
        
        // Autoplay
        this.iniciarAutoplay();
        
        // Pausar autoplay ao passar mouse
        this.carrossel.addEventListener('mouseenter', () => this.pararAutoplay());
        this.carrossel.addEventListener('mouseleave', () => this.iniciarAutoplay());
        
        // Navegação por teclado
        document.addEventListener('keydown', (e) => this.navegacaoTeclado(e));
        
        // Touch/swipe support
        this.adicionarSuporteTouch();
    }
    
    criarModal() {
        if (!document.querySelector('.modal-overlay')) {
            const modalHTML = `
                <div class="modal-overlay" id="modal-imagem">
                    <div class="modal-content">
                        <img src="" alt="" class="modal-imagem">
                        <button class="modal-close" onclick="fecharModal()">&times;</button>
                        <button class="modal-nav modal-prev" onclick="navegarModalPrev()">&#8249;</button>
                        <button class="modal-nav modal-next" onclick="navegarModalNext()">&#8250;</button>
                        <div class="modal-counter">
                            <span class="modal-atual">1</span> / <span class="modal-total">1</span>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
    }
    
    abrirModal(index) {
        this.modalAtivo = true;
        this.slideModalAtual = index;
        const modal = document.getElementById('modal-imagem');
        
        this.atualizarImagemModal();
        this.atualizarContadorModal();
        
        modal.classList.add('ativo');
        
        document.body.style.overflow = 'hidden';

        window.carrosselAtivo = this;
    }
    
    atualizarImagemModal() {
        const modal = document.getElementById('modal-imagem');
        const modalImagem = modal.querySelector('.modal-imagem');
        const imagemAtual = this.imagens[this.slideModalAtual];
        
        modalImagem.src = imagemAtual.src;
        modalImagem.alt = imagemAtual.alt;
    }
    
    atualizarContadorModal() {
        const modal = document.getElementById('modal-imagem');
        const contadorAtual = modal.querySelector('.modal-atual');
        const contadorTotal = modal.querySelector('.modal-total');
        
        contadorAtual.textContent = this.slideModalAtual + 1;
        contadorTotal.textContent = this.imagens.length;
    }
    
    navegarModalAnterior() {
        if (!this.modalAtivo) return;
        
        this.slideModalAtual = this.slideModalAtual === 0 ? 
            this.imagens.length - 1 : this.slideModalAtual - 1;
        
        this.atualizarImagemModal();
        this.atualizarContadorModal();
    }
    
    navegarModalProximo() {
        if (!this.modalAtivo) return;
        
        this.slideModalAtual = (this.slideModalAtual + 1) % this.imagens.length;
        
        this.atualizarImagemModal();
        this.atualizarContadorModal();
    }
    
    fecharModal() {
        this.modalAtivo = false;
        const modal = document.getElementById('modal-imagem');
        modal.classList.remove('ativo');
        document.body.style.overflow = '';
        window.carrosselAtivo = null;
    }
    
    slideProximo() {
        this.slideAtual = (this.slideAtual + 1) % this.imagens.length;
        this.atualizarSlide();
    }
    
    slideAnterior() {
        this.slideAtual = this.slideAtual === 0 ? this.imagens.length - 1 : this.slideAtual - 1;
        this.atualizarSlide();
    }
    
    irParaSlide(index) {
        this.slideAtual = index;
        this.atualizarSlide();
    }
    
    atualizarSlide() {
        // Atualizar imagens
        this.imagens.forEach((imagem, index) => {
            imagem.classList.toggle('ativa', index === this.slideAtual);
        });
        
        // Atualizar indicadores
        this.indicadores.forEach((indicador, index) => {
            indicador.classList.toggle('ativo', index === this.slideAtual);
        });
    }
    
    iniciarAutoplay() {
        this.pararAutoplay();
        this.autoplayInterval = setInterval(() => {
            if (!this.modalAtivo) {
                this.slideProximo();
            }
        }, 5000);
    }
    
    pararAutoplay() {
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
            this.autoplayInterval = null;
        }
    }
    
    navegacaoTeclado(e) {
        if (this.modalAtivo) {
            if (e.key === 'ArrowLeft') this.navegarModalAnterior();
            if (e.key === 'ArrowRight') this.navegarModalProximo();
            if (e.key === 'Escape') this.fecharModal();
        } else {
            if (e.key === 'ArrowLeft') this.slideAnterior();
            if (e.key === 'ArrowRight') this.slideProximo();
        }
    }
    
    adicionarSuporteTouch() {
        let startX = 0;
        let endX = 0;
        
        const handleTouchStart = (e) => {
            startX = e.touches[0].clientX;
        };
        
        const handleTouchEnd = (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe();
        };
        
        this.carrossel.addEventListener('touchstart', handleTouchStart);
        this.carrossel.addEventListener('touchend', handleTouchEnd);
        
        const modal = document.getElementById('modal-imagem');
        if (modal) {
            modal.addEventListener('touchstart', handleTouchStart);
            modal.addEventListener('touchend', (e) => {
                if (this.modalAtivo) {
                    endX = e.changedTouches[0].clientX;
                    this.handleSwipeModal();
                }
            });
        }
    }
    
    handleSwipe() {
        const diffX = startX - endX;
        
        if (Math.abs(diffX) > 50) {
            if (diffX > 0) {
                this.slideProximo();
            } else {
                this.slideAnterior();
            }
        }
    }
    
    handleSwipeModal() {
        const diffX = startX - endX;
        
        if (Math.abs(diffX) > 50) {
            if (diffX > 0) {
                this.navegarModalProximo();
            } else {
                this.navegarModalAnterior();
            }
        }
    }
}

// Funções globais para o modal
function fecharModal() {
    if (window.carrosselAtivo) {
        window.carrosselAtivo.fecharModal();
    }
}

function navegarModalPrev() {
    if (window.carrosselAtivo) {
        window.carrosselAtivo.navegarModalAnterior();
    }
}

function navegarModalNext() {
    if (window.carrosselAtivo) {
        window.carrosselAtivo.navegarModalProximo();
    }
}

// Fechar modal ao clicar fora da imagem
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        fecharModal();
    }
});

// Inicializar carrosséis quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Inicializa todos os carrosseis na página
    inicializarCarrosseis();
    
    // Adiciona navegação suave para os links do menu
    adicionarNavegacaoSuave();
    
    // Inicializar carrosséis
    const carrosseisElementos = document.querySelectorAll('.carrossel');
    const carrosseis = Array.from(carrosseisElementos).map(elemento => new Carrossel(elemento));
});

// Inicializa todos os carrosseis encontrados na página
function inicializarCarrosseis() {
    const carrosseis = document.querySelectorAll('.carrossel');
    
    carrosseis.forEach(carrossel => {
        const imagens = carrossel.querySelectorAll('.carrossel-imagem');
        const indicadores = carrossel.querySelectorAll('.indicador');
        const btnPrev = carrossel.querySelector('.carrossel-prev');
        const btnNext = carrossel.querySelector('.carrossel-next');
        
        let slideAtual = 0;
        let autoSlide = null;
        
        // Função para mostrar um slide específico
        function mostrarSlide(indice) {
            // Remove classe ativa de todas as imagens e indicadores
            imagens.forEach(img => img.classList.remove('ativa'));
            indicadores.forEach(ind => ind.classList.remove('ativo'));
            
            // Normaliza o índice (loop circular)
            if (indice >= imagens.length) {
                slideAtual = 0;
            } else if (indice < 0) {
                slideAtual = imagens.length - 1;
            } else {
                slideAtual = indice;
            }
            
            // Ativa o slide e indicador correspondente
            imagens[slideAtual].classList.add('ativa');
            indicadores[slideAtual].classList.add('ativo');
        }
        
        // Função para ir para o próximo slide
        function proximoSlide() {
            mostrarSlide(slideAtual + 1);
        }
        
        // Função para ir para o slide anterior
        function slideAnterior() {
            mostrarSlide(slideAtual - 1);
        }
        
        // Função para iniciar o autoplay
        function iniciarAutoSlide() {
            autoSlide = setInterval(proximoSlide, 5000); // Muda slide a cada 5 segundos
        }
        
        // Função para parar o autoplay
        function pararAutoSlide() {
            if (autoSlide) {
                clearInterval(autoSlide);
                autoSlide = null;
            }
        }
        
        // Event listeners para os botões
        btnPrev.addEventListener('click', function() {
            pararAutoSlide();
            slideAnterior();
            iniciarAutoSlide();
        });
        
        btnNext.addEventListener('click', function() {
            pararAutoSlide();
            proximoSlide();
            iniciarAutoSlide();
        });
        
        // Event listeners para os indicadores
        indicadores.forEach((indicador, indice) => {
            indicador.addEventListener('click', function() {
                pararAutoSlide();
                mostrarSlide(indice);
                iniciarAutoSlide();
            });
        });
        
        // Pausa o autoplay quando o mouse está sobre o carrossel
        carrossel.addEventListener('mouseenter', pararAutoSlide);
        carrossel.addEventListener('mouseleave', iniciarAutoSlide);
        
        // Navegação por teclado (setas)
        carrossel.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowLeft') {
                pararAutoSlide();
                slideAnterior();
                iniciarAutoSlide();
            } else if (e.key === 'ArrowRight') {
                pararAutoSlide();
                proximoSlide();
                iniciarAutoSlide();
            }
        });
        
        // Torna o carrossel focável para navegação por teclado
        carrossel.setAttribute('tabindex', '0');
        
        // Suporte para touch/swipe em dispositivos móveis
        let touchStartX = 0;
        let touchEndX = 0;
        
        carrossel.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        carrossel.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });
        
        function handleSwipe() {
            const swipeDistance = touchStartX - touchEndX;
            const minSwipeDistance = 50;
            
            if (Math.abs(swipeDistance) > minSwipeDistance) {
                pararAutoSlide();
                
                if (swipeDistance > 0) {
                    // Swipe para esquerda - próximo slide
                    proximoSlide();
                } else {
                    // Swipe para direita - slide anterior
                    slideAnterior();
                }
                
                iniciarAutoSlide();
            }
        }
        
        // Inicia o autoplay
        iniciarAutoSlide();
    });
}

//Adiciona navegação suave para os links do menu
function adicionarNavegacaoSuave() {
    const linksMenu = document.querySelectorAll('.nav-link[href^="#"]');
    
    linksMenu.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Adiciona efeito de paralaxe suave ao hero
function adicionarEfeitoParallax() {
    const hero = document.querySelector('.hero');
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        if (hero) {
            hero.style.transform = `translateY(${rate}px)`;
        }
    });
}

// Adiciona animações de entrada para os elementos
function adicionarAnimacoesEntrada() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    // Observa elementos que devem ter animação de entrada
    const elementosAnimados = document.querySelectorAll('.habilidade-card, .projeto-card, .section-title');
    
    elementosAnimados.forEach(elemento => {
        elemento.style.opacity = '0';
        elemento.style.transform = 'translateY(30px)';
        elemento.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(elemento);
    });
}

// Adiciona indicador de progresso de leitura
function adicionarIndicadorProgresso() {
    const indicador = document.createElement('div');
    indicador.id = 'progress-bar';
    indicador.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 0%;
        height: 3px;
        background: linear-gradient(90deg, #2563eb, #764ba2);
        z-index: 9999;
        transition: width 0.1s ease;
    `;
    
    document.body.appendChild(indicador);
    
    window.addEventListener('scroll', function() {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        indicador.style.width = scrolled + '%';
    });
}

// Inicializa recursos adicionais quando a página carrega
window.addEventListener('load', function() {
    // Adiciona animações de entrada
    adicionarAnimacoesEntrada();
    
    // Adiciona indicador de progresso
    adicionarIndicadorProgresso();
});