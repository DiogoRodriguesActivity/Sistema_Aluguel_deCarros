package br.com.pucminas.aluguel_carros_bh.dto;

import br.com.pucminas.aluguel_carros_bh.model.AvaliacaoFinanceira;
import br.com.pucminas.aluguel_carros_bh.model.Parecer;
import br.com.pucminas.aluguel_carros_bh.model.StatusPedido;

import java.time.LocalDateTime;

public record AvaliacaoResponse(
        Long id,
        Long pedidoId,
        Parecer parecer,
        String observacao,
        LocalDateTime data,
        StatusPedido statusPedido
) {
    public static AvaliacaoResponse de(AvaliacaoFinanceira avaliacao) {
        return new AvaliacaoResponse(
                avaliacao.getId(),
                avaliacao.getPedido().getId(),
                avaliacao.getParecer(),
                avaliacao.getObservacao(),
                avaliacao.getData(),
                avaliacao.getPedido().getStatus()
        );
    }
}
