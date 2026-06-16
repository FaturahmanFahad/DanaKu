/**
 * DanaKu - Toast Notification Component
 */

const Toast = {
    // Shows alert toast
    show: function(message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast flex items-center p-4 rounded-xl glass-panel shadow-lg border-l-4 transition-all duration-300`;
        
        let borderClass = 'border-indigo-500';
        let glowClass = 'glow-primary';
        let iconSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
        let textClass = 'text-indigo-400';

        if (type === 'success') {
            borderClass = 'border-emerald-500';
            glowClass = 'glow-emerald';
            textClass = 'text-emerald-400';
            iconSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
        } else if (type === 'error') {
            borderClass = 'border-rose-500';
            glowClass = 'glow-rose';
            textClass = 'text-rose-400';
            iconSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
        } else if (type === 'warning') {
            borderClass = 'border-amber-500';
            glowClass = 'glow-amber';
            textClass = 'text-amber-400';
            iconSvg = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
        }

        toast.classList.add(borderClass, glowClass);
        toast.innerHTML = `
            <div class="flex-shrink-0 ${textClass} mr-3">
                ${iconSvg}
            </div>
            <div class="text-sm font-medium text-slate-100">${message}</div>
        `;

        container.appendChild(toast);

        // Auto remove toast after delay
        setTimeout(() => {
            toast.classList.add('hide');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3500);
    }
};
