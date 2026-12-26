package br.com.visaodoporto.backend;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import br.com.visaodoporto.backend.repository.CapacitacaoRepository;
import br.com.visaodoporto.backend.repository.TrabalhadorRepository;
import tools.jackson.databind.json.JsonMapper;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** PATCH /api/trabalhadores/{id}/ativo, no formato que o front Next.js envia. */
@SpringBootTest
class TrabalhadorAtivoApiTest {
    @Autowired WebApplicationContext context;
    @Autowired CapacitacaoRepository capacitacoes;
    @Autowired TrabalhadorRepository trabalhadores;
    private MockMvc mvc;
    private String id;

    @BeforeEach void preparar() throws Exception {
        capacitacoes.deleteAll();
        trabalhadores.deleteAll();
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
        String resposta = mvc.perform(post("/api/trabalhadores").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Pessoa fictícia\",\"matricula\":\"ATV-001\",\"empresa\":\"Empresa fictícia\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        id = JsonMapper.builder().build().readTree(resposta).get("id").asText();
    }

    private String caminho(String trabalhador) { return "/api/trabalhadores/" + trabalhador + "/ativo"; }

    @Test void desativaEReativaEPersiste() throws Exception {
        mvc.perform(patch(caminho(id)).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.matricula").value("ATV-001"))
                .andExpect(jsonPath("$.ativo").value(false));
        mvc.perform(get("/api/trabalhadores/" + id)).andExpect(jsonPath("$.ativo").value(false));
        assertFalse(trabalhadores.findById(UUID.fromString(id)).orElseThrow().isAtivo());

        mvc.perform(patch(caminho(id)).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":true}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(true));
        mvc.perform(get("/api/trabalhadores")).andExpect(jsonPath("$[0].ativo").value(true));
    }

    @Test void repetirOMesmoValorNaoEErro() throws Exception {
        for (int i = 0; i < 2; i++) {
            mvc.perform(patch(caminho(id)).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.ativo").value(false));
        }
    }

    @Test void trabalhadorInexistenteDevolve404() throws Exception {
        mvc.perform(patch(caminho(UUID.randomUUID().toString())).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Trabalhador não encontrado."));
    }

    @Test void corpoInvalidoDevolve400ESemAlterar() throws Exception {
        for (String corpo : new String[] {"{}", "{\"ativo\":null}", "{\"ativo\":[]}", "nao-e-json"}) {
            mvc.perform(patch(caminho(id)).contentType(MediaType.APPLICATION_JSON).content(corpo))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(patch(caminho("nao-e-uuid")).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isBadRequest());
        assertTrue(trabalhadores.findById(UUID.fromString(id)).orElseThrow().isAtivo());
    }

    @Test void desativadoNaoRecebeCapacitacao() throws Exception {
        mvc.perform(patch(caminho(id)).contentType(MediaType.APPLICATION_JSON).content("{\"ativo\":false}"))
                .andExpect(status().isOk());
        LocalDate hoje = LocalDate.now(ZoneId.of("America/Sao_Paulo"));
        String capacitacao = """
            {"codigo":"DEMO","nome":"Curso fictício","realizadaEm":"%s","validaAte":"%s",
             "verificada":false,"fonte":"Demonstração","verificadaPor":null}
            """.formatted(hoje.minusDays(1), hoje.plusDays(30));
        mvc.perform(post("/api/trabalhadores/" + id + "/capacitacoes").contentType(MediaType.APPLICATION_JSON).content(capacitacao))
                .andExpect(status().isConflict());
        assertEquals(0, capacitacoes.count());
    }
}
