from django.shortcuts import render, redirect
from django.contrib import messages
from .models import Agendamento, Conversa, Notificacao
from consultas.models import Instituicao
from django.http import Http404
from django.shortcuts import render, get_object_or_404
from django.contrib.auth.decorators import login_required
from .forms import AgendamentoForm
from django.urls import reverse #para redicionar o agend cancelado para o espaço cancelado
from consultas.models import Animal

# Create your views here.
@login_required(login_url='login')
def agendar_visita(request, animal_id):
    animal = Animal.objects.filter(id=animal_id).first()

    if animal is None:
        raise Http404("Animal não encontrado.")

    form = AgendamentoForm(request.POST or None)

    if request.method == 'POST':
        if form.is_valid():
            data = form.cleaned_data['data']
            periodo = form.cleaned_data['periodo']
            telefone = form.cleaned_data['telefone']
            mensagem = form.cleaned_data['mensagem']

            if periodo == 'manha':
                horario = '10:00'
            else:
                horario = '15:00'

            try:
                agendamento = Agendamento.objects.create(
                    usuario=request.user,
                    animal=animal,
                    data=data,
                    horario=horario,
                    telefone=telefone,
                    mensagem=mensagem
                )
            except Exception:
                messages.error(
                    request,
                    'Já há uma visita para essa data e horário. Por favor, escolha outros!'
                )
                return render(
                    request,
                    'agendamentos/agendar_visitas.html',
                    {'animal': animal, 'form': form}
                )

            return redirect(
                'agend_completo',
                agendamento_id=agendamento.id
            )

    return render(
        request,
        'agendamentos/agendar_visitas.html',
        {'animal': animal, 'form': form}
    )

@login_required(login_url='login')
def mensagens(request):

    ong_id = request.GET.get('ong')

    # Verifica se o usuário veio de um perfil de instituição
    if ong_id:
        instituicao = get_object_or_404(Instituicao, id=ong_id)

        # Recupera a conversa existente ou cria uma nova
        conversa, criada = Conversa.objects.get_or_create(
            usuario=request.user,
            instituicao=instituicao
        )

        conversa_selecionada = conversa.id

    else:
        conversa_selecionada = None

    # Busca todas as conversas do usuário
    conversas = Conversa.objects.filter(
        usuario=request.user
    ).select_related(
        'instituicao'
    ).prefetch_related(
        'mensagens'
    )

    return render(request, 'agendamentos/mensagens.html', {
        'conversas': conversas,
        'conversa_selecionada': conversa_selecionada,
    })


def agendamentos(request):

    agendamentos = Agendamento.objects.filter(
        usuario=request.user
    ).select_related('animal', 'animal__instituicao').order_by('-id')

    proximos_count = agendamentos.filter(
        situacao='pendente'
    ).count()

    cancelados_count = agendamentos.filter(
        situacao='cancelado'
    ).count()

    total_count = agendamentos.count()

    return render(
        request,
        'agendamentos/agendamentos.html',
        {
            'agendamentos': agendamentos,
            'proximos_count': proximos_count,
            'cancelados_count': cancelados_count,
            'total_count': total_count,
        }
    )

@login_required
def notificacoes(request):

    notificacoes = Notificacao.objects.filter(usuario=request.user) #Consulta o model Notificacao e as notificações do usuário conectado.

    total = notificacoes.count()
    nao_lidas = notificacoes.filter(lida=False).count()
    lidas = notificacoes.filter(lida=True).count()

    return render(request, 'agendamentos/notificacoes.html', {
        'notificacoes': notificacoes,
        'total': total,
        'nao_lidas': nao_lidas,
        'lidas': lidas,
    }) #Envia as notificações e os resultados para o template

@login_required(login_url='login')
def agend_completo(request, agendamento_id):

    agendamento = Agendamento.objects.filter( #acessa, consulta e verifica se pertence ao user
        id=agendamento_id, #busca o agendamento
        usuario=request.user #verifica se foi feito pelo usuário
    ).select_related('animal', 'animal__instituicao').first() 
    #first retorna o primeiro objeto encontrado ou None, caso nenhum registro corresponda ao dados durante consulta.

    if agendamento is None:
        raise Http404("Agendamento não encontrado!") #caso o usuário tente acessar um agendamento inexistente
    
    if request.method == 'POST':
        if request.POST.get('cancelar_agendamento') == '1': #verifica se o formulário enviado está relacionado ao cancelamento
            if agendamento.situacao != 'cancelado':
                agendamento.situacao = 'cancelado'
                agendamento.save(update_fields=['situacao'])
                messages.success(request, 'Agendamento cancelado com sucesso!')

            return redirect(f"{reverse('agendamentos')}?aba=cancelled")

    return render(request,'agendamentos/agend_completo.html',{'agendamento': agendamento})